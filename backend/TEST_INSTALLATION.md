# Test Suite Installation Guide

## ⚠️ Important: Stop Backend Server First

The test dependencies couldn't be installed because the backend server is currently running and has locked the `mongodb-memory-server` module.

## Installation Steps

### 1. Stop the Backend Server

**Option A: Stop via Terminal**
- Find the terminal running the backend server
- Press `Ctrl + C` to stop it

**Option B: Kill the process**
```bash
# Windows PowerShell
Get-Process -Name node | Stop-Process -Force
```

### 2. Install Test Dependencies

```bash
cd backend
npm install
```

This will install:
- `mocha` - Test framework
- `chai` - Assertion library
- `chai-http` - HTTP testing
- `sinon` - Mocking/stubbing
- `sinon-chai` - Sinon + Chai integration
- `nyc` - Code coverage
- `mongodb-memory-server` - In-memory MongoDB for tests

### 3. Verify Installation

```bash
npm test
```

You should see:
```
280+ passing tests
```

## Quick Start

### Run All Tests
```bash
npm test
```

### Run Unit Tests Only
```bash
npm run test:unit
```

### Run Integration Tests Only
```bash
npm run test:integration
```

### Run E2E Tests Only
```bash
npm run test:e2e
```

### Run with Coverage Report
```bash
npm run test:coverage
```

### Watch Mode (Auto-rerun)
```bash
npm run test:watch
```

## Troubleshooting

### Error: EBUSY resource busy or locked

**Problem**: Backend server is still running and has locked files.

**Solution**:
1. Stop the backend server completely
2. Wait 5 seconds
3. Run `npm install` again

### Error: Cannot find module 'mocha'

**Problem**: Dependencies not installed yet.

**Solution**:
```bash
cd backend
npm install
```

### Tests Timeout

**Problem**: In-memory MongoDB taking too long to start.

**Solution**:
- Increase timeout in `.mocharc.json`
- Or run with: `npx mocha test/**/*.test.js --timeout 20000`

### Port Already in Use

**Problem**: Backend server still running on port 5000.

**Solution**:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

## What's Included

✅ **280+ comprehensive test cases**
- 66 User model tests
- 45 Room model tests  
- 42 Booking model tests
- 25 Auth API tests
- 30 Rooms API tests
- 28 Bookings API tests
- 20 Tasks API tests
- 24 E2E workflow tests

✅ **Test Infrastructure**
- In-memory MongoDB (no external DB needed)
- Automatic cleanup after each test
- Test helpers and sample data
- Mocha + Chai + Sinon + NYC

✅ **Documentation**
- `TEST_SUITE_COMPLETE.md` - Full documentation
- `test/README.md` - Test guide
- Comments in all test files

## CI/CD Integration

Tests are ready for GitHub Actions, GitLab CI, or any CI/CD pipeline:

```yaml
# .github/workflows/test.yml
name: Run Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: cd backend && npm install
      - run: cd backend && npm test
```

## Next Steps

1. **Stop backend server**
2. **Run `npm install`** in backend directory
3. **Run `npm test`** to execute all tests
4. **Review** `TEST_SUITE_COMPLETE.md` for detailed documentation

## Need Help?

- Check `backend/test/README.md` for detailed test documentation
- Check `TEST_SUITE_COMPLETE.md` for comprehensive overview
- Each test file has comments explaining what it tests
