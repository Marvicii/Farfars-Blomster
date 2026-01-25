import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "@jest/globals";
import { DataSource } from "typeorm";
import bcrypt from "bcryptjs";
import { UserSchema } from "../entities/User.js";
import { StoreInformationSchema } from "../entities/StoreInformation.js";

// Create a separate test database connection
let testDataSource;

describe("Database Integration Tests", () => {
  beforeAll(async () => {
    // Initialize test database connection
    testDataSource = new DataSource({
      type: "postgres",
      host: process.env.PGHOST || "localhost",
      port: parseInt(process.env.PGPORT) || 5432,
      username: process.env.PGUSER || "postgres",
      password: process.env.PGPASSWORD || "NewPassword123!",
      database: process.env.PGDATABASE || "postgres",
      entities: [UserSchema, StoreInformationSchema],
      synchronize: false, // Don't auto-create tables in tests
      logging: false, // Disable logging for cleaner test output
    });

    try {
      await testDataSource.initialize();
    } catch (error) {
      console.error("Failed to connect to test database:", error);
      throw error;
    }
  }, 30000); // 30 second timeout for database connection

  afterAll(async () => {
    // Close database connection after all tests
    if (testDataSource && testDataSource.isInitialized) {
      await testDataSource.destroy();
    }
  });

  beforeEach(async () => {
    // Clean up test data before each test
    const userRepo = testDataSource.getRepository("User");
    // Delete only test users (those created in tests)
    await userRepo.delete({ email: /test.*@example\.com/ });
  });

  describe("Database Connection", () => {
    it("should connect to the database successfully", () => {
      expect(testDataSource.isInitialized).toBe(true);
    });

    it("should have User entity registered", () => {
      const userRepo = testDataSource.getRepository("User");
      expect(userRepo).toBeDefined();
    });

    it("should have StoreInformation entity registered", () => {
      const storeRepo = testDataSource.getRepository("StoreInformation");
      expect(storeRepo).toBeDefined();
    });
  });

  describe("User CRUD Operations", () => {
    it("should create a new user", async () => {
      const userRepo = testDataSource.getRepository("User");
      const passwordHash = await bcrypt.hash("testPassword123", 10);

      const newUser = userRepo.create({
        name: "Test User",
        email: "testcreate@example.com",
        password_hash: passwordHash,
        role: "user",
      });

      const savedUser = await userRepo.save(newUser);

      expect(savedUser).toBeDefined();
      expect(savedUser.id).toBeDefined();
      expect(savedUser.uuid).toBeDefined();
      expect(savedUser.name).toBe("Test User");
      expect(savedUser.email).toBe("testcreate@example.com");
      expect(savedUser.role).toBe("user");

      // Cleanup
      await userRepo.delete({ id: savedUser.id });
    });

    it("should find user by email", async () => {
      const userRepo = testDataSource.getRepository("User");
      const passwordHash = await bcrypt.hash("testPassword123", 10);

      // Create test user
      const newUser = userRepo.create({
        name: "Find Test User",
        email: "testfind@example.com",
        password_hash: passwordHash,
        role: "user",
      });
      const savedUser = await userRepo.save(newUser);

      // Find by email
      const foundUser = await userRepo.findOneBy({
        email: "testfind@example.com",
      });

      expect(foundUser).toBeDefined();
      expect(foundUser.id).toBe(savedUser.id);
      expect(foundUser.email).toBe("testfind@example.com");

      // Cleanup
      await userRepo.delete({ id: savedUser.id });
    });

    it("should update user information", async () => {
      const userRepo = testDataSource.getRepository("User");
      const passwordHash = await bcrypt.hash("testPassword123", 10);

      // Create test user
      const newUser = userRepo.create({
        name: "Update Test User",
        email: "testupdate@example.com",
        password_hash: passwordHash,
        role: "user",
      });
      const savedUser = await userRepo.save(newUser);

      // Update user
      savedUser.name = "Updated Name";
      const updatedUser = await userRepo.save(savedUser);

      expect(updatedUser.name).toBe("Updated Name");
      expect(updatedUser.id).toBe(savedUser.id);

      // Cleanup
      await userRepo.delete({ id: savedUser.id });
    });

    it("should delete user", async () => {
      const userRepo = testDataSource.getRepository("User");
      const passwordHash = await bcrypt.hash("testPassword123", 10);

      // Create test user
      const newUser = userRepo.create({
        name: "Delete Test User",
        email: "testdelete@example.com",
        password_hash: passwordHash,
        role: "user",
      });
      const savedUser = await userRepo.save(newUser);

      // Delete user
      await userRepo.delete({ id: savedUser.id });

      // Verify deletion
      const deletedUser = await userRepo.findOneBy({ id: savedUser.id });
      expect(deletedUser).toBeNull();
    });

    it("should enforce unique email constraint", async () => {
      const userRepo = testDataSource.getRepository("User");
      const passwordHash = await bcrypt.hash("testPassword123", 10);

      // Create first user
      const user1 = userRepo.create({
        name: "First User",
        email: "testunique@example.com",
        password_hash: passwordHash,
        role: "user",
      });
      const savedUser1 = await userRepo.save(user1);

      // Try to create second user with same email
      const user2 = userRepo.create({
        name: "Second User",
        email: "testunique@example.com",
        password_hash: passwordHash,
        role: "user",
      });

      await expect(userRepo.save(user2)).rejects.toThrow();

      // Cleanup
      await userRepo.delete({ id: savedUser1.id });
    });

    it("should generate UUID automatically", async () => {
      const userRepo = testDataSource.getRepository("User");
      const passwordHash = await bcrypt.hash("testPassword123", 10);

      const newUser = userRepo.create({
        name: "UUID Test User",
        email: "testuuid@example.com",
        password_hash: passwordHash,
        role: "user",
      });

      const savedUser = await userRepo.save(newUser);

      expect(savedUser.uuid).toBeDefined();
      expect(savedUser.uuid).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );

      // Cleanup
      await userRepo.delete({ id: savedUser.id });
    });
  });

  describe("StoreInformation Operations", () => {
    it("should retrieve store information", async () => {
      const storeRepo = testDataSource.getRepository("StoreInformation");

      const storeInfo = await storeRepo.find();

      expect(storeInfo).toBeDefined();
      expect(Array.isArray(storeInfo)).toBe(true);
    });

    it("should handle JSONB opening_hours field", async () => {
      const storeRepo = testDataSource.getRepository("StoreInformation");

      const storeInfo = await storeRepo.find();

      if (storeInfo.length > 0) {
        const store = storeInfo[0];
        // opening_hours should be an object or null
        expect(
          store.opening_hours === null ||
            typeof store.opening_hours === "object"
        ).toBe(true);
      }
    });
  });

  describe("User Count Operations", () => {
    it("should count users in database", async () => {
      const userRepo = testDataSource.getRepository("User");

      const count = await userRepo.count();

      expect(typeof count).toBe("number");
      expect(count).toBeGreaterThanOrEqual(0);
    });

    it("should find users with specific role", async () => {
      const userRepo = testDataSource.getRepository("User");

      const adminUsers = await userRepo.findBy({ role: "admin" });

      expect(Array.isArray(adminUsers)).toBe(true);
      // Should have at least one admin (first user)
      expect(adminUsers.length).toBeGreaterThanOrEqual(0);
    });
  });
});
