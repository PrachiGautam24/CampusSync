# CampusSync Backend - Test Suite

Comprehensive test suite for CampusSync backend API using Mocha and Chai.

## Test Structure

```
test/
├── setup.js                    # Global test configuration
├── helpers/                    # Test utilities
│   ├── dbHelper.js            # Database connection & cleanup
│   └── testData.js            # Sample test data
├── unit/                       # Unit tests for models
│   └── models/
│       ├── user.test.js       # User model tests
│       ├── room.test.js       # Room model tests
│       └── booking.test.js    # Booking model tests
├── integration/                # API endpoint tests
│   ├── auth.test.js           # Authentication API tests
│   ├── rooms.test.js          # Rooms API tests
│   └── bookings.test.js       # Bookings API tests
└── e2e/                        # End-to-end workflow tests
    └── booking-flow.test.js   # Complete booking lifecycle
```

## Test Coverage

### Unit Tests (Models)
- ✅ User Model (66 tests)
  - User creation & validation
  - Password hashing & matching
  - JWT token generation
  - Email verification
  - Password reset
  - User queries & updates

- ✅ Room Model (45 tests)
  - Room creation & validation
  - Enum validations (type, status)
  - Facilities management
  - Complex queries & filtering
  - Pagination & sorting

- ✅ Booking Model (42 tests)
  - Booking creation & validation
  - Status management
  - Conflict detection
  - Timestamps
  - User/Room relationships

### Integration Tests (API Endpoints)
- ✅ Authentication API (25 tests)
  - Signup/Login
  - Email verification
  - Password management
  - Token validation
  - Security edge cases

- ✅ Rooms API (30 tests)
  - CRUD operations
  - Weekend blocking
  - Filtering & search
  - Availability checking
  - Admin-only operations

- ✅ Bookings API (28 tests)
  - Booking creation
  - Weekend restrictions
  - Conflict prevention
  - Cancel/Update operations
  - Authorization checks

### End-to-End Tests (Workflows)
- ✅ Complete Booking Flow (4 scenarios)
  - Full lifecycle (signup → book → cancel)
  - Weekend restriction enforcement
  - Concurrent booking handling
  - Multiple bookings per user

**Total: 236+ test cases**

## Running Tests

### Install Dependencies
```bash
npm install
```

### Run All Tests
```bash
npm test
```

### Run Specific Test Suites
```bash
# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# End-to-end tests only
npm run test:e2e
```

### Watch Mode (Auto-rerun on changes)
```bash
npm run test:watch
```

### Coverage Report
```bash
npm run test:coverage
```

## Test Configuration

### Environment Variables
Tests automatically use test environment settings:
- `NODE_ENV=test`
- In-memory MongoDB (mongodb-memory-server)
- Test JWT secret

### Timeouts
- Unit tests: 5 seconds
- Integration tests: 10 seconds
- E2E tests: 15 seconds

### Database
Tests use an in-memory MongoDB instance:
- No external database required
- Automatic cleanup after each test
- Fast execution
- Isolated test environment

## Writing New Tests

### Test File Template
```javascript
const { expect } = require('../setup');
const dbHelper = require('../helpers/dbHelper');
const Model = require('../../models/Model');

describe('Feature Name', () => {
  before(async () => {
    await dbHelper.connect();
  });

  afterEach(async () => {
    await dbHelper.clearDatabase();
  });

  after(async () => {
    await dbHelper.closeDatabase();
  });

  it('should do something', async () => {
    // Test code
    expect(result).to.equal(expected);
  });
});
```

### API Test Template
```javascript
const { expect, chai } = require('../setup');
const app = require('../../server');

describe('API Endpoint', () => {
  let request;

  before(async () => {
    await dbHelper.connect();
    request = chai.request(app).keepOpen();
  });

  after(async () => {
    request.close();
    await dbHelper.closeDatabase();
  });

  it('should handle request', async () => {
    const res = await request
      .get('/api/endpoint')
      .set('Authorization', `Bearer ${token}`);

    expect(res).to.have.status(200);
    expect(res.body).to.have.property('success', true);
  });
});
```

## Test Data

Sample data is available in `helpers/testData.js`:
- `validUser` - Valid user object
- `adminUser` - Admin user object
- `validRoom` - Valid room object
- `validBooking` - Valid booking object
- Helper functions for dates

## Edge Cases Covered

### Authentication
- ✅ Invalid email formats
- ✅ Weak passwords
- ✅ Duplicate accounts
- ✅ Missing required fields
- ✅ Invalid tokens
- ✅ Unverified users
- ✅ Password reset expiry

### Bookings
- ✅ Weekend blocking (Saturday/Sunday)
- ✅ Past date prevention
- ✅ Booking conflicts
- ✅ Concurrent booking attempts
- ✅ Invalid time slots
- ✅ Non-existent rooms
- ✅ Unauthorized access
- ✅ Double cancellation
- ✅ Completed booking updates

### Rooms
- ✅ Invalid enums (type, status)
- ✅ Duplicate room numbers
- ✅ Capacity validation
- ✅ Weekend availability
- ✅ Complex filtering
- ✅ Authorization checks

## CI/CD Integration

Tests are ready for CI/CD pipelines:

### GitHub Actions Example
```yaml
- name: Run Tests
  run: npm test
  env:
    NODE_ENV: test
```

### Docker Support
```dockerfile
RUN npm test
```

## Debugging Tests

### Run Single Test File
```bash
npx mocha test/unit/models/user.test.js
```

### Run Single Test Case
```bash
npx mocha test/unit/models/user.test.js --grep "should create a valid user"
```

### Verbose Output
```bash
npx mocha test/**/*.test.js --reporter json
```

## Best Practices

1. **Isolation**: Each test is independent
2. **Cleanup**: Database cleared after each test
3. **Naming**: Descriptive test names
4. **Coverage**: All endpoints and edge cases
5. **Performance**: Fast execution with in-memory DB
6. **Maintainability**: DRY principle with helpers

## Troubleshooting

### Tests Hanging
- Check timeout settings
- Ensure database connections close
- Look for unhandled promises

### Random Failures
- Check for test interdependencies
- Verify database cleanup
- Review async/await usage

### Memory Issues
- Reduce concurrent tests
- Increase timeout
- Check for memory leaks

## Contributing

When adding new features:
1. Write tests first (TDD)
2. Cover happy path + edge cases
3. Update this README
4. Run full test suite before PR

## Resources

- [Mocha Documentation](https://mochajs.org/)
- [Chai Assertion Library](https://www.chaijs.com/)
- [Chai HTTP Plugin](https://www.chaijs.com/plugins/chai-http/)
- [Sinon Stubs/Mocks](https://sinonjs.org/)
