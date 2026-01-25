# Test Structure

This project uses Jest for testing with a centralized test directory structure.

## Directory Structure

```
frontend/
├── __tests__/
│   ├── unit/                    # Unit tests (with mocks)
│   │   └── api.test.js
│   └── integration/             # Integration tests (real API calls)
│       └── api.integration.test.js
├── jest.config.js               # Unit test configuration
├── jest.integration.config.js   # Integration test configuration
└── babel.config.js              # Babel config for ES6 support
```

## Running Tests

### Unit Tests (Fast, with mocks)
```bash
npm test
```

### Integration Tests (Requires backend running)
```bash
npm run test:integration
```

### Run All Tests
```bash
npm run test:all
```

## Test Types

### Unit Tests (`__tests__/unit/`)
- Use mocks and stubs
- Fast execution
- Test individual functions in isolation
- No external dependencies required

### Integration Tests (`__tests__/integration/`)
- Make real HTTP calls to backend
- Test full stack communication
- Require backend server to be running
- Verify actual data persistence

## Adding New Tests

### Unit Test
Create a new file in `__tests__/unit/`:
```javascript
import { yourFunction } from '../../services/yourModule';

describe('Your Module', () => {
  it('should do something', () => {
    // Your test here
  });
});
```

### Integration Test
Create a new file in `__tests__/integration/`:
```javascript
import { yourAPI } from '../../services/api';

describe('Your API Integration', () => {
  it('should communicate with backend', async () => {
    // Your test here
  });
});
```

## Configuration

- **babel.config.js**: Transpiles ES6 modules to CommonJS for Node
- **jest.config.js**: Unit test settings
- **jest.integration.config.js**: Integration test settings (longer timeout)

## Best Practices

1. Keep unit tests fast and isolated
2. Mock external dependencies in unit tests
3. Use integration tests to verify real API behavior
4. Always run unit tests before committing
5. Run integration tests before deploying
