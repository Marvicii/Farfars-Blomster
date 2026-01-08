module.exports = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  transform: {
    "^.+\\.js$": "babel-jest",
  },
  testMatch: ["**/__tests__/unit/**/*.test.js"],
  collectCoverageFrom: [
    "services/**/*.js",
    "pages/**/*.js",
    "components/**/*.js",
    "!**/__tests__/**",
    "!**/node_modules/**",
  ],
};
