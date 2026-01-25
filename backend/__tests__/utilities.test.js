/**
 * Utilities Tests
 * Pure function testing for validation and utility modules
 */

import { describe, it, expect } from "@jest/globals";
import {
  isValidEmail,
  isValidContent,
  sanitizeHTML,
  parseIntArray,
  parseTextArray,
  validateRequired,
} from "../utils/validation.js";

describe("Email Validation", () => {
  it("should validate correct email addresses", () => {
    expect(isValidEmail("test@example.com")).toBe(true);
    expect(isValidEmail("user.name@domain.co.uk")).toBe(true);
    expect(isValidEmail("contact+tag@company.io")).toBe(true);
  });

  it("should reject invalid email addresses", () => {
    expect(isValidEmail("notanemail")).toBe(false);
    expect(isValidEmail("@example.com")).toBe(false);
    expect(isValidEmail("test@")).toBe(false);
    expect(isValidEmail("test @example.com")).toBe(false);
  });

  it("should reject empty emails", () => {
    expect(isValidEmail("")).toBe(false);
    expect(isValidEmail("   ")).toBe(false);
  });

  it("should handle null and undefined", () => {
    expect(isValidEmail(null)).toBe(false);
    expect(isValidEmail(undefined)).toBe(false);
  });
});

describe("Content Validation", () => {
  it("should validate non-empty content", () => {
    expect(isValidContent("Hello World")).toBe(true);
    expect(isValidContent("a")).toBe(true);
    expect(isValidContent("Test 123")).toBe(true);
  });

  it("should reject empty content", () => {
    expect(!isValidContent("")).toBe(true);
    expect(!isValidContent("   ")).toBe(true);
    expect(!isValidContent("\n\t")).toBe(true);
  });

  it("should reject null and undefined", () => {
    expect(isValidContent(null)).toBeFalsy();
    expect(isValidContent(undefined)).toBeFalsy();
  });

  it("should trim whitespace", () => {
    expect(isValidContent("  hello  ")).toBe(true);
    expect(isValidContent("   \n   ")).toBe(false);
  });
});

describe("HTML Sanitization", () => {
  it("should remove HTML tags", () => {
    expect(sanitizeHTML("<b>bold</b>")).toBe("bold");
    expect(sanitizeHTML("<p>paragraph</p>")).toBe("paragraph");
    expect(sanitizeHTML("<div>content</div>")).toBe("content");
  });

  it("should remove script tags and content", () => {
    expect(sanitizeHTML("<script>alert('xss')</script>text")).toBe("text");
    expect(sanitizeHTML("<p>safe</p><script>malicious</script>")).toBe("safe");
  });

  it("should remove dangerous event handlers", () => {
    expect(
      sanitizeHTML('<img src="x" onerror="alert(\'xss\')" />')
    ).not.toContain("onerror");
  });

  it("should preserve plain text", () => {
    expect(sanitizeHTML("Just plain text")).toBe("Just plain text");
    expect(sanitizeHTML("Text with !@#$% chars")).toContain("!@#$%");
  });

  it("should handle null and undefined", () => {
    expect(sanitizeHTML(null)).toBe(null);
    expect(sanitizeHTML(undefined)).toBe(undefined);
  });

  it("should handle nested tags", () => {
    expect(sanitizeHTML("<div><b><i>nested</i></b></div>")).toBe("nested");
  });

  it("should strip style tags", () => {
    // Style content is shown because only script tags are specially handled
    const result = sanitizeHTML("<style>body{color:red}</style>text");
    expect(result).not.toContain("<style>");
    expect(result).toContain("text");
  });

  it("should handle self-closing tags", () => {
    expect(sanitizeHTML("<br /><p>text</p>")).toBe("text");
    expect(sanitizeHTML("<hr><p>text</p>")).toBe("text");
  });
});

describe("Integer Array Parsing", () => {
  it("should parse array input", () => {
    expect(parseIntArray([1, 2, 3])).toEqual([1, 2, 3]);
    expect(parseIntArray(["1", "2", "3"])).toEqual([1, 2, 3]);
  });

  it("should parse JSON strings", () => {
    expect(parseIntArray("[1,2,3]")).toEqual([1, 2, 3]);
    expect(parseIntArray("[3, 1, 2]")).toEqual([1, 2, 3]);
    expect(parseIntArray("[5]")).toEqual([5]);
  });

  it("should parse comma-separated strings", () => {
    expect(parseIntArray("1,2,3")).toEqual([1, 2, 3]);
    expect(parseIntArray("3, 1, 2")).toEqual([1, 2, 3]);
    expect(parseIntArray("5")).toEqual([5]);
  });

  it("should sort results numerically", () => {
    expect(parseIntArray([3, 1, 2])).toEqual([1, 2, 3]);
    expect(parseIntArray("5,2,8,1")).toEqual([1, 2, 5, 8]);
  });

  it("should filter invalid numbers", () => {
    expect(parseIntArray(["1", "abc", "2", "xyz"])).toEqual([1, 2]);
    expect(parseIntArray("1, invalid, 2")).toEqual([1, 2]);
  });

  it("should handle empty input", () => {
    expect(parseIntArray(null)).toEqual([]);
    expect(parseIntArray(undefined)).toEqual([]);
    expect(parseIntArray("")).toEqual([]);
    expect(parseIntArray([])).toEqual([]);
  });

  it("should handle float numbers", () => {
    const result = parseIntArray([1.5, 2.9, 3.1]);
    expect(result.every((n) => Number.isInteger(n))).toBe(true);
  });

  it("should handle negative numbers", () => {
    expect(parseIntArray([-3, 1, -2])).toEqual([-3, -2, 1]);
    expect(parseIntArray("-5,-2,-8")).toEqual([-8, -5, -2]);
  });

  it("should handle zero", () => {
    expect(parseIntArray([0, 1, 2])).toEqual([0, 1, 2]);
    expect(parseIntArray("0,5,2")).toEqual([0, 2, 5]);
  });

  it("should handle large numbers", () => {
    expect(parseIntArray([1000000, 500000])).toEqual([500000, 1000000]);
  });
});

describe("Text Array Parsing", () => {
  it("should parse array input", () => {
    expect(parseTextArray(["a", "b", "c"])).toEqual(["a", "b", "c"]);
    expect(parseTextArray([1, 2, 3])).toEqual(["1", "2", "3"]);
  });

  it("should parse JSON strings", () => {
    expect(parseTextArray('["a","b","c"]')).toEqual(["a", "b", "c"]);
    expect(parseTextArray('["hello", "world"]')).toEqual(["hello", "world"]);
  });

  it("should parse comma-separated strings", () => {
    expect(parseTextArray("a,b,c")).toEqual(["a", "b", "c"]);
    expect(parseTextArray("hello, world, test")).toEqual([
      "hello",
      "world",
      "test",
    ]);
  });

  it("should parse single value", () => {
    expect(parseTextArray("single")).toEqual(["single"]);
    expect(parseTextArray("value")).toEqual(["value"]);
  });

  it("should trim whitespace", () => {
    expect(parseTextArray(["  a  ", "  b  "])).toEqual(["a", "b"]);
    expect(parseTextArray("  a  ,  b  ")).toEqual(["a", "b"]);
  });

  it("should filter empty strings", () => {
    expect(parseTextArray(["a", "", "b", ""])).toEqual(["a", "b"]);
    expect(parseTextArray("a, , b, ")).toEqual(["a", "b"]);
  });

  it("should handle empty input", () => {
    expect(parseTextArray(null)).toEqual([]);
    expect(parseTextArray(undefined)).toEqual([]);
    expect(parseTextArray("")).toEqual([]);
    expect(parseTextArray([])).toEqual([]);
  });

  it("should preserve special characters", () => {
    expect(parseTextArray(["test@example.com", "user+tag"])).toEqual([
      "test@example.com",
      "user+tag",
    ]);
  });

  it("should handle unicode characters", () => {
    expect(parseTextArray(["café", "naïve", "résumé"])).toEqual([
      "café",
      "naïve",
      "résumé",
    ]);
  });

  it("should handle case sensitivity", () => {
    const result = parseTextArray(["Apple", "apple", "APPLE"]);
    expect(result).toEqual(["Apple", "apple", "APPLE"]);
  });
});

describe("Required Field Validation", () => {
  it("should pass when all required fields present", () => {
    const obj = { name: "John", email: "john@example.com", age: 25 };
    expect(validateRequired(obj, ["name", "email"])).toBe(null);
  });

  it("should fail when required field missing", () => {
    const obj = { email: "john@example.com" };
    const error = validateRequired(obj, ["name", "email"]);
    expect(error).toBe("name is required");
  });

  it("should fail when required field is null", () => {
    const obj = { name: null, email: "john@example.com" };
    const error = validateRequired(obj, ["name", "email"]);
    expect(error).toBe("name is required");
  });

  it("should fail when required field is undefined", () => {
    const obj = { email: "john@example.com" };
    const error = validateRequired(obj, ["name", "email"]);
    expect(error).toBe("name is required");
  });

  it("should fail when required field is empty string", () => {
    const obj = { name: "", email: "john@example.com" };
    const error = validateRequired(obj, ["name", "email"]);
    expect(error).toBe("name is required");
  });

  it("should return error for first missing field only", () => {
    const obj = { age: 25 };
    const error = validateRequired(obj, ["name", "email", "age"]);
    expect(error).toBe("name is required");
  });

  it("should validate multiple fields successfully", () => {
    const obj = { name: "John", email: "john@example.com", phone: "123" };
    expect(validateRequired(obj, ["name", "email", "phone"])).toBe(null);
  });

  it("should handle empty required fields array", () => {
    const obj = { name: "John" };
    expect(validateRequired(obj, [])).toBe(null);
  });

  it("should handle objects with extra properties", () => {
    const obj = {
      name: "John",
      email: "john@example.com",
      extra1: "value1",
      extra2: "value2",
    };
    expect(validateRequired(obj, ["name", "email"])).toBe(null);
  });

  it("should be case-sensitive for field names", () => {
    const obj = { Name: "John", email: "john@example.com" };
    const error = validateRequired(obj, ["name", "email"]);
    expect(error).toBe("name is required"); // lowercase 'name' not found
  });
});

describe("Combined Validation Scenarios", () => {
  it("should validate and sanitize user input", () => {
    const userInput = "<script>alert('xss')</script>Hello";
    const sanitized = sanitizeHTML(userInput);
    const isValid = isValidContent(sanitized);

    expect(sanitized).not.toContain("<script>");
    expect(isValid).toBeTruthy();
  });

  it("should validate multiple email addresses", () => {
    const emails = parseTextArray("test@example.com,invalid,john@example.com");
    const validEmails = emails.filter((e) => isValidEmail(e));

    expect(validEmails).toEqual(["test@example.com", "john@example.com"]);
    expect(validEmails.length).toBe(2);
  });

  it("should parse and validate event list", () => {
    const eventString = '["summer", "sale", "holiday"]';
    const events = parseTextArray(eventString);
    const hasContent = events.every((e) => isValidContent(e));

    expect(events).toEqual(["summer", "sale", "holiday"]);
    expect(hasContent).toBe(true);
  });

  it("should handle complex user data validation", () => {
    const userData = {
      name: "  John Doe  ",
      email: "john@example.com",
      bio: "<b>Developer</b><script>alert('xss')</script>",
      eventIds: "[1, 2, 3]",
    };

    const validationErrors = [];

    if (!isValidContent(userData.name.trim())) {
      validationErrors.push("name");
    }
    if (!isValidEmail(userData.email)) {
      validationErrors.push("email");
    }

    userData.bio = sanitizeHTML(userData.bio);
    if (!isValidContent(userData.bio)) {
      validationErrors.push("bio");
    }

    const eventIds = parseIntArray(userData.eventIds);
    expect(eventIds).toEqual([1, 2, 3]);
    expect(validationErrors.length).toBe(0);
  });
});
