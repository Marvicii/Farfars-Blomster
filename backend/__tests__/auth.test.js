import { describe, it, expect } from "@jest/globals";
import bcrypt from "bcryptjs";

describe("Email Sanitization", () => {
  it("should convert email to lowercase", () => {
    const email = "TEST@EXAMPLE.COM";
    const normalized = email.toLowerCase();
    expect(normalized).toBe("test@example.com");
  });

  it("should handle mixed case emails", () => {
    const email = "Test.User@Example.COM";
    const normalized = email.toLowerCase();
    expect(normalized).toBe("test.user@example.com");
  });

  it("should detect duplicate emails regardless of case", () => {
    const email1 = "test@example.com";
    const email2 = "TEST@EXAMPLE.COM";
    expect(email1.toLowerCase()).toBe(email2.toLowerCase());
  });
});

describe("Password Hashing", () => {
  it("should hash passwords with bcrypt", async () => {
    const password = "testPassword123";
    const hash = await bcrypt.hash(password, 10);

    expect(hash).not.toBe(password);
    expect(hash.length).toBeGreaterThan(20);
  });

  it("should verify correct password", async () => {
    const password = "testPassword123";
    const hash = await bcrypt.hash(password, 10);

    const matches = await bcrypt.compare(password, hash);
    expect(matches).toBe(true);
  });

  it("should reject incorrect password", async () => {
    const password = "testPassword123";
    const hash = await bcrypt.hash(password, 10);

    const matches = await bcrypt.compare("wrongPassword", hash);
    expect(matches).toBe(false);
  });
});

describe("Email Validation", () => {
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  it("should accept valid email addresses", () => {
    expect(isValidEmail("test@example.com")).toBe(true);
    expect(isValidEmail("user.name@example.co.uk")).toBe(true);
    expect(isValidEmail("test+tag@example.com")).toBe(true);
  });

  it("should reject invalid email addresses", () => {
    expect(isValidEmail("notanemail")).toBe(false);
    expect(isValidEmail("@example.com")).toBe(false);
    expect(isValidEmail("test@")).toBe(false);
    expect(isValidEmail("test@.com")).toBe(false);
    expect(isValidEmail("")).toBe(false);
  });
});
