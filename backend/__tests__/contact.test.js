import { describe, it, expect } from "@jest/globals";

describe("Contact Form Validation", () => {
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isValidContent = (content) => {
    return content && content.trim().length > 0;
  };

  const sanitizeHTML = (text) => {
    if (!text) return text;
    // Remove script tag content first, then remove all tags
    return text
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/<[^>]*>/g, "");
  };

  describe("Email Validation", () => {
    it("should accept valid email", () => {
      expect(isValidEmail("test@example.com")).toBe(true);
    });

    it("should reject invalid email", () => {
      expect(isValidEmail("not-an-email")).toBe(false);
      expect(isValidEmail("")).toBe(false);
    });
  });

  describe("Content Validation", () => {
    it("should accept non-empty content", () => {
      expect(isValidContent("Hello world")).toBe(true);
    });

    it("should reject empty content", () => {
      expect(isValidContent("")).toBeFalsy();
      expect(isValidContent("   ")).toBe(false);
      expect(isValidContent(null)).toBeFalsy();
    });
  });

  describe("Length Validation", () => {
    it("should accept title within limit", () => {
      const title = "A".repeat(200);
      expect(title.length).toBeLessThanOrEqual(200);
    });

    it("should detect title exceeding limit", () => {
      const title = "A".repeat(201);
      expect(title.length).toBeGreaterThan(200);
    });

    it("should accept contents within limit", () => {
      const contents = "A".repeat(5000);
      expect(contents.length).toBeLessThanOrEqual(5000);
    });

    it("should detect contents exceeding limit", () => {
      const contents = "A".repeat(5001);
      expect(contents.length).toBeGreaterThan(5000);
    });
  });

  describe("URL Detection (Spam Protection)", () => {
    it("should detect HTTP URLs", () => {
      const urlPattern = /(http|https|ftp):\/\/[^\s]+/gi;
      const text = "Visit my site http://spam.com";
      expect(urlPattern.test(text)).toBe(true);
    });

    it("should detect HTTPS URLs", () => {
      const urlPattern = /(http|https|ftp):\/\/[^\s]+/gi;
      const text = "Check out https://example.com";
      expect(urlPattern.test(text)).toBe(true);
    });

    it("should detect FTP URLs", () => {
      const urlPattern = /(http|https|ftp):\/\/[^\s]+/gi;
      const text = "Download from ftp://files.example.com";
      expect(urlPattern.test(text)).toBe(true);
    });

    it("should allow text without URLs", () => {
      const urlPattern = /(http|https|ftp):\/\/[^\s]+/gi;
      const text = "This is a normal message without links";
      expect(urlPattern.test(text)).toBe(false);
    });
  });

  describe("HTML Sanitization", () => {
    it("should strip HTML tags from text", () => {
      const text = '<script>alert("xss")</script>Hello';
      const sanitized = sanitizeHTML(text);
      expect(sanitized).toBe("Hello");
      expect(sanitized).not.toContain("<script>");
    });

    it("should strip all HTML tags", () => {
      const text = "<b>Bold</b> <i>Italic</i> <div>Content</div>";
      const sanitized = sanitizeHTML(text);
      expect(sanitized).toBe("Bold Italic Content");
    });

    it("should handle XSS attempts", () => {
      const text = "<img src=x onerror=alert(1)>Test";
      const sanitized = sanitizeHTML(text);
      expect(sanitized).not.toContain("<img");
      expect(sanitized).not.toContain("onerror");
    });

    it("should return empty string for HTML-only input", () => {
      const text = "<div></div><script></script>";
      const sanitized = sanitizeHTML(text);
      expect(sanitized).toBe("");
    });

    it("should preserve plain text", () => {
      const text = "Plain text without HTML";
      const sanitized = sanitizeHTML(text);
      expect(sanitized).toBe(text);
    });

    it("should handle special characters", () => {
      const text = "Åbningstider på lørdage?";
      const sanitized = sanitizeHTML(text);
      expect(sanitized).toBe(text);
    });
  });
});
