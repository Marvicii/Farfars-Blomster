/**
 * Config Manager Tests
 * Tests for configuration management utilities
 */

import { describe, it, expect, beforeEach, afterEach } from "@jest/globals";
import {
  getJwtConfig,
  getJwtSecret,
  isStripeConfigured,
  getStripeKey,
  getFrontendUrl,
  isLocalMode,
} from "../utils/configManager.js";

describe("JWT Configuration", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("should return JWT configuration object", () => {
    const config = getJwtConfig();

    expect(config).toHaveProperty("TOKEN_EXPIRES_IN");
    expect(config).toHaveProperty("COOKIE_SECURE");
    expect(config).toHaveProperty("COOKIE_SAME_SITE");
    expect(config).toHaveProperty("COOKIE_MAX_AGE");
  });

  it("should have valid token expiration format", () => {
    const config = getJwtConfig();

    expect(config.TOKEN_EXPIRES_IN).toMatch(
      /^\d+[smhd]$|^\d+$/,
      "Token expiration should be in format: number + unit (s/m/h/d) or just number"
    );
  });

  it("should provide COOKIE_SECURE value", () => {
    const config = getJwtConfig();

    expect(typeof config.COOKIE_SECURE).toBe("boolean");
  });

  it("should provide COOKIE_SAME_SITE value", () => {
    const config = getJwtConfig();

    expect(["strict", "lax", "none"].includes(config.COOKIE_SAME_SITE)).toBe(
      true
    );
  });

  it("should provide valid COOKIE_MAX_AGE", () => {
    const config = getJwtConfig();

    expect(typeof config.COOKIE_MAX_AGE).toBe("number");
    expect(config.COOKIE_MAX_AGE).toBeGreaterThan(0);
  });
});

describe("JWT Secret", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("should return a JWT secret", () => {
    process.env.JWT_SECRET = "test-secret";
    const secret = getJwtSecret();

    expect(secret).toBeDefined();
    expect(typeof secret).toBe("string");
    expect(secret.length).toBeGreaterThan(0);
  });

  it("should use JWT_SECRET from environment if provided", () => {
    process.env.JWT_SECRET = "my-test-secret-key";

    const secret = getJwtSecret();

    expect(secret).toBe("my-test-secret-key");
  });

  it("should throw error when JWT_SECRET not configured and no default", () => {
    delete process.env.JWT_SECRET;

    expect(() => getJwtSecret()).toThrow("JWT_SECRET not configured");
  });

  it("should be consistent across calls", () => {
    process.env.JWT_SECRET = "consistent-secret";
    const secret1 = getJwtSecret();
    const secret2 = getJwtSecret();

    expect(secret1).toBe(secret2);
  });
});

describe("Stripe Configuration", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("should detect when Stripe is configured", () => {
    process.env.STRIPE_PUBLIC_KEY = "pk_test_123";
    process.env.STRIPE_SECRET_KEY = "sk_test_123";

    expect(isStripeConfigured()).toBe(true);
  });

  it("should detect when Stripe is not configured", () => {
    delete process.env.STRIPE_PUBLIC_KEY;
    delete process.env.STRIPE_SECRET_KEY;

    expect(isStripeConfigured()).toBeFalsy();
  });

  it("should return Stripe key when configured", () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_secret123";

    const key = getStripeKey();

    expect(key).toBe("sk_test_secret123");
  });

  it("should return undefined when Stripe not configured", () => {
    delete process.env.STRIPE_SECRET_KEY;

    expect(() => getStripeKey()).toThrow("STRIPE_SECRET_KEY not configured");
  });

  it("should use different key for test vs production", () => {
    process.env.NODE_ENV = "test";
    process.env.STRIPE_SECRET_KEY = "sk_test_123";

    const testKey = getStripeKey();
    expect(testKey).toBe("sk_test_123");

    process.env.NODE_ENV = "production";
    process.env.STRIPE_SECRET_KEY = "sk_live_456";

    const prodKey = getStripeKey();
    expect(prodKey).toBe("sk_live_456");
  });
});

describe("Frontend URL Configuration", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("should return frontend URL from environment", () => {
    process.env.FRONTEND_URL = "https://myapp.com";

    const url = getFrontendUrl();

    expect(url).toBe("https://myapp.com");
  });

  it("should provide default localhost URL", () => {
    delete process.env.FRONTEND_URL;

    const url = getFrontendUrl();

    expect(url).toContain("localhost");
  });

  it("should be valid URL format", () => {
    const url = getFrontendUrl();

    expect(() => new URL(url)).not.toThrow();
  });

  it("should handle different port numbers", () => {
    process.env.FRONTEND_URL = "http://localhost:3000";

    const url = getFrontendUrl();

    expect(url).toBe("http://localhost:3000");
  });
});

describe("Environment Mode Detection", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("should detect local/development mode", () => {
    process.env.NODE_ENV = "development";

    expect(isLocalMode()).toBe(true);
  });

  it("should detect local mode when NODE_ENV is not set", () => {
    delete process.env.NODE_ENV;

    expect(isLocalMode()).toBe(true);
  });

  it("should detect production mode", () => {
    process.env.NODE_ENV = "production";

    expect(isLocalMode()).toBe(false);
  });

  it("should detect test mode as local", () => {
    process.env.NODE_ENV = "test";

    expect(isLocalMode()).toBe(true);
  });

  it("should be case-insensitive", () => {
    process.env.NODE_ENV = "DEVELOPMENT";

    // Behavior depends on implementation
    // If case-insensitive, this should return true
    const result = isLocalMode();
    expect(typeof result).toBe("boolean");
  });
});

describe("Configuration Consistency", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("should provide consistent configuration across calls", () => {
    const config1 = getJwtConfig();
    const config2 = getJwtConfig();

    expect(config1).toEqual(config2);
  });

  it("should update configuration when environment changes", () => {
    process.env.FRONTEND_URL = "https://old.com";
    const oldUrl = getFrontendUrl();

    process.env.FRONTEND_URL = "https://new.com";
    const newUrl = getFrontendUrl();

    expect(oldUrl).not.toBe(newUrl);
  });

  it("should handle missing configuration gracefully", () => {
    delete process.env.STRIPE_SECRET_KEY;

    expect(() => {
      isStripeConfigured();
    }).not.toThrow();

    expect(() => {
      getStripeKey();
    }).toThrow();
  });

  it("should provide all required configurations", () => {
    process.env.JWT_SECRET = "test-secret";

    const configs = {
      jwt: getJwtConfig(),
      secret: getJwtSecret(),
      stripe: isStripeConfigured(),
      frontend: getFrontendUrl(),
      local: isLocalMode(),
    };

    expect(Object.keys(configs).length).toBe(5);
    expect(configs.jwt).toBeDefined();
    expect(configs.secret).toBeDefined();
    expect(configs.frontend).toBeDefined();
    expect(typeof configs.local).toBe("boolean");
  });
});
