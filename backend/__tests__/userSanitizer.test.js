/**
 * User Sanitizer Tests
 * Tests for user data sanitization functions
 */

import { describe, it, expect } from "@jest/globals";
import { sanitizeUser, sanitizeUsers } from "../utils/userSanitizer.js";

describe("User Sanitization", () => {
  describe("sanitizeUser (single user)", () => {
    it("should remove password from user object", () => {
      const user = {
        id: 1,
        uuid: "test-uuid",
        email: "user@example.com",
        password: "secretpassword123",
        name: "John Doe",
        role: "user",
      };

      const sanitized = sanitizeUser(user);

      expect(sanitized).not.toHaveProperty("password");
      expect(sanitized).toHaveProperty("email");
      expect(sanitized).toHaveProperty("name");
      expect(sanitized).toHaveProperty("id");
    });

    it("should preserve specified fields only (id, uuid, name, email, role)", () => {
      const user = {
        id: 1,
        uuid: "abc-123",
        email: "user@example.com",
        password: "secret",
        name: "John",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        extraField: "should-not-appear",
      };

      const sanitized = sanitizeUser(user);

      expect(sanitized.id).toBe(1);
      expect(sanitized.uuid).toBe("abc-123");
      expect(sanitized.email).toBe("user@example.com");
      expect(sanitized.name).toBe("John");
      expect(sanitized.role).toBe("user");
      expect(sanitized).not.toHaveProperty("createdAt");
      expect(sanitized).not.toHaveProperty("extraField");
    });

    it("should handle user without password", () => {
      const user = {
        id: 1,
        uuid: "test-uuid",
        email: "user@example.com",
        name: "John",
        role: "user",
      };

      const sanitized = sanitizeUser(user);

      expect(sanitized.id).toBe(1);
      expect(sanitized.email).toBe("user@example.com");
      expect(sanitized.name).toBe("John");
    });

    it("should not mutate original user object", () => {
      const user = {
        id: 1,
        uuid: "test-uuid",
        email: "user@example.com",
        password: "secret",
        name: "John",
        role: "user",
      };

      const originalKeys = Object.keys(user);
      sanitizeUser(user);

      expect(Object.keys(user)).toEqual(originalKeys);
      expect(user).toHaveProperty("password");
    });

    it("should handle null user", () => {
      const result = sanitizeUser(null);
      expect(result).toBe(null);
    });

    it("should handle undefined user", () => {
      const result = sanitizeUser(undefined);
      expect(result).toBeFalsy();
    });

    it("should return new object instance", () => {
      const user = {
        id: 1,
        uuid: "uuid",
        email: "user@example.com",
        name: "John",
        role: "user",
      };

      const sanitized = sanitizeUser(user);

      expect(sanitized).not.toBe(user);
      expect(sanitized.id).toEqual(user.id);
    });

    it("should work with admin users", () => {
      const admin = {
        id: 1,
        uuid: "admin-uuid",
        email: "admin@example.com",
        name: "Admin User",
        password: "adminpass",
        role: "admin",
        permissions: ["read", "write", "delete"],
      };

      const sanitized = sanitizeUser(admin);

      expect(sanitized).not.toHaveProperty("password");
      expect(sanitized.role).toBe("admin");
      expect(sanitized).not.toHaveProperty("permissions");
    });
  });

  describe("sanitizeUsers (multiple users)", () => {
    it("should sanitize array of users", () => {
      const users = [
        {
          id: 1,
          uuid: "u1",
          email: "user1@example.com",
          name: "User1",
          password: "secret1",
          role: "user",
        },
        {
          id: 2,
          uuid: "u2",
          email: "user2@example.com",
          name: "User2",
          password: "secret2",
          role: "user",
        },
        {
          id: 3,
          uuid: "u3",
          email: "user3@example.com",
          name: "User3",
          password: "secret3",
          role: "admin",
        },
      ];

      const sanitized = sanitizeUsers(users);

      expect(sanitized).toHaveLength(3);
      sanitized.forEach((user) => {
        expect(user).not.toHaveProperty("password");
        expect(user).toHaveProperty("id");
        expect(user).toHaveProperty("email");
      });
    });

    it("should preserve order of users", () => {
      const users = [
        {
          id: 3,
          uuid: "u3",
          email: "user3@example.com",
          name: "User3",
          password: "secret3",
          role: "user",
        },
        {
          id: 1,
          uuid: "u1",
          email: "user1@example.com",
          name: "User1",
          password: "secret1",
          role: "user",
        },
        {
          id: 2,
          uuid: "u2",
          email: "user2@example.com",
          name: "User2",
          password: "secret2",
          role: "user",
        },
      ];

      const sanitized = sanitizeUsers(users);

      expect(sanitized[0].id).toBe(3);
      expect(sanitized[1].id).toBe(1);
      expect(sanitized[2].id).toBe(2);
    });

    it("should handle empty array", () => {
      const users = [];

      const sanitized = sanitizeUsers(users);

      expect(sanitized).toEqual([]);
      expect(Array.isArray(sanitized)).toBe(true);
    });

    it("should not mutate original users array", () => {
      const users = [
        {
          id: 1,
          uuid: "u1",
          email: "user@example.com",
          name: "User",
          password: "secret",
          role: "user",
        },
      ];

      const originalLength = users.length;
      const originalPassword = users[0].password;

      sanitizeUsers(users);

      expect(users.length).toBe(originalLength);
      expect(users[0].password).toBe(originalPassword);
    });

    it("should handle array with null/undefined elements gracefully", () => {
      const users = [
        {
          id: 1,
          uuid: "u1",
          email: "user@example.com",
          name: "User",
          password: "secret",
          role: "user",
        },
        null,
      ];

      const result = sanitizeUsers(users);
      expect(Array.isArray(result)).toBe(true);
    });

    it("should work with large arrays", () => {
      const users = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        uuid: `uuid-${i}`,
        email: `user${i}@example.com`,
        name: `User ${i}`,
        password: `secret${i}`,
        role: i % 10 === 0 ? "admin" : "user",
      }));

      const sanitized = sanitizeUsers(users);

      expect(sanitized).toHaveLength(50);
      sanitized.forEach((user) => {
        expect(user).not.toHaveProperty("password");
        expect(user.name).toBeDefined();
      });
    });
  });

  describe("Integration scenarios", () => {
    it("should sanitize single user from database query", () => {
      const dbUser = {
        id: 1,
        uuid: "550e8400-e29b-41d4-a716-446655440000",
        email: "john@example.com",
        password: "$2b$10$abcdefghijklmnopqrstuvwxyz",
        name: "John Doe",
        role: "user",
        createdAt: "2024-01-15T10:30:00Z",
      };

      const sanitized = sanitizeUser(dbUser);

      expect(sanitized).toMatchObject({
        id: 1,
        uuid: "550e8400-e29b-41d4-a716-446655440000",
        email: "john@example.com",
        name: "John Doe",
        role: "user",
      });
      expect(sanitized).not.toHaveProperty("password");
    });

    it("should sanitize users from database find() query", () => {
      const dbUsers = [
        {
          id: 1,
          uuid: "u1",
          email: "user1@example.com",
          name: "User1",
          password: "$2b$10$hash1",
          role: "admin",
        },
        {
          id: 2,
          uuid: "u2",
          email: "user2@example.com",
          name: "User2",
          password: "$2b$10$hash2",
          role: "user",
        },
        {
          id: 3,
          uuid: "u3",
          email: "user3@example.com",
          name: "User3",
          password: "$2b$10$hash3",
          role: "user",
        },
      ];

      const sanitized = sanitizeUsers(dbUsers);

      expect(sanitized).toHaveLength(3);
      sanitized.forEach((user, index) => {
        expect(user).not.toHaveProperty("password");
        expect(user.email).toBe(dbUsers[index].email);
        expect(user.role).toBe(dbUsers[index].role);
      });
    });

    it("should work in API response context", () => {
      const user = {
        id: 1,
        uuid: "test-uuid",
        email: "user@example.com",
        password: "secret",
        name: "John Doe",
        role: "user",
        apiKey: "private-key-123",
      };

      const apiResponse = sanitizeUser(user);

      expect(apiResponse).not.toHaveProperty("password");
      expect(apiResponse).not.toHaveProperty("apiKey");
      expect(apiResponse.email).toBe("user@example.com");
    });
  });

  describe("Edge cases", () => {
    it("should handle user with password field set to null", () => {
      const user = {
        id: 1,
        uuid: "test-uuid",
        email: "user@example.com",
        password: null,
        name: "John",
        role: "user",
      };

      const sanitized = sanitizeUser(user);

      expect(sanitized).not.toHaveProperty("password");
      expect(sanitized.name).toBe("John");
    });

    it("should handle user with password field set to empty string", () => {
      const user = {
        id: 1,
        uuid: "test-uuid",
        email: "user@example.com",
        password: "",
        name: "John",
        role: "user",
      };

      const sanitized = sanitizeUser(user);

      expect(sanitized).not.toHaveProperty("password");
    });

    it("should handle user with all required fields", () => {
      const user = {
        id: 123,
        uuid: "perfect-uuid",
        email: "perfect@example.com",
        name: "Perfect User",
        role: "user",
        password: "secret",
      };

      const sanitized = sanitizeUser(user);

      expect(sanitized.id).toBe(123);
      expect(sanitized.uuid).toBe("perfect-uuid");
      expect(sanitized.email).toBe("perfect@example.com");
      expect(sanitized.name).toBe("Perfect User");
      expect(sanitized.role).toBe("user");
    });

    it("should handle user with missing optional fields", () => {
      const user = {
        id: 1,
        email: "user@example.com",
        password: "secret",
      };

      const sanitized = sanitizeUser(user);

      expect(sanitized.id).toBe(1);
      expect(sanitized.email).toBe("user@example.com");
      expect(sanitized.uuid).toBeUndefined();
    });
  });
});
