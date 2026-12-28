/**
 * Test Setup File
 * Configures test environment and global hooks
 */

const chai = require('chai');
const chaiHttp = require('chai-http');
const sinonChai = require('sinon-chai');

// Configure Chai
chai.use(chaiHttp);
chai.use(sinonChai);

// Set test environment
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
process.env.JWT_EXPIRE = '1d';

// Global test timeout
const DEFAULT_TIMEOUT = 10000;

// Export for use in tests
module.exports = {
  chai,
  expect: chai.expect,
  should: chai.should(),
  DEFAULT_TIMEOUT
};
