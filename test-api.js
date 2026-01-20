const http = require('http');

// Test configuration
const API_BASE = 'http://localhost:5000';
const tests = [];
let passedTests = 0;
let totalTests = 0;

// Color codes for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

// Test helper function
function addTest(name, url, expectedStatus = 200, method = 'GET', data = null) {
  tests.push({ name, url, expectedStatus, method, data });
}

// HTTP request helper
function makeRequest(url, method = 'GET', data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const parsedBody = body ? JSON.parse(body) : {};
          resolve({
            statusCode: res.statusCode,
            body: parsedBody,
            headers: res.headers
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            body: body,
            headers: res.headers
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Run a single test
async function runTest(test) {
  try {
    const response = await makeRequest(test.url, test.method, test.data);
    const passed = response.statusCode === test.expectedStatus;

    if (passed) {
      console.log(`${colors.green}✓${colors.reset} ${test.name}`);
      passedTests++;
    } else {
      console.log(`${colors.red}✗${colors.reset} ${test.name}`);
      console.log(`  Expected status: ${test.expectedStatus}, Got: ${response.statusCode}`);
      if (response.body && response.body.error) {
        console.log(`  Error: ${response.body.error}`);
      }
    }

    totalTests++;
    return { passed, response };
  } catch (error) {
    console.log(`${colors.red}✗${colors.reset} ${test.name}`);
    console.log(`  Connection Error: ${error.message}`);
    totalTests++;
    return { passed: false, error };
  }
}

// Setup test cases
function setupTests() {
  console.log(`${colors.blue}${colors.bold}Setting up Netflix Clone API Tests...${colors.reset}\n`);

  // Health check
  addTest('Health Check', `${API_BASE}/api/health`, 200);

  // Basic movie endpoints
  addTest('Get Movies', `${API_BASE}/api/movies`, 200);
  addTest('Get Featured Movies', `${API_BASE}/api/movies/featured`, 200);
  addTest('Get Trending Movies', `${API_BASE}/api/movies/trending`, 200);
  addTest('Get New Releases', `${API_BASE}/api/movies/new-releases`, 200);

  // Search functionality
  addTest('Search Movies', `${API_BASE}/api/movies/search?q=dark`, 200);

  // Authentication endpoints (should work without auth)
  addTest('Register User', `${API_BASE}/api/auth/register`, 400, 'POST', {
    // Missing required fields to test validation
  });

  // Test invalid endpoints
  addTest('Invalid Endpoint', `${API_BASE}/api/invalid-endpoint`, 404);

  // CORS preflight
  addTest('CORS Preflight', `${API_BASE}/api/movies`, 200, 'OPTIONS');
}

// Run all tests
async function runAllTests() {
  console.log(`${colors.yellow}Starting API Tests...${colors.reset}\n`);

  for (const test of tests) {
    await runTest(test);
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log('\n' + '='.repeat(50));
  console.log(`${colors.bold}Test Results:${colors.reset}`);
  console.log(`Passed: ${colors.green}${passedTests}${colors.reset}/${totalTests}`);
  console.log(`Failed: ${colors.red}${totalTests - passedTests}${colors.reset}/${totalTests}`);

  if (passedTests === totalTests) {
    console.log(`${colors.green}${colors.bold}🎉 All tests passed!${colors.reset}`);
  } else {
    console.log(`${colors.yellow}⚠️  Some tests failed. Check backend server status.${colors.reset}`);
  }
  console.log('='.repeat(50));
}

// Check if backend is running
async function checkBackendStatus() {
  try {
    const response = await makeRequest(`${API_BASE}/api/health`);
    if (response.statusCode === 200) {
      console.log(`${colors.green}✓ Backend server is running${colors.reset}`);
      console.log(`  API URL: ${API_BASE}`);
      if (response.body && response.body.message) {
        console.log(`  Status: ${response.body.message}`);
      }
      return true;
    } else {
      console.log(`${colors.red}✗ Backend server returned status: ${response.statusCode}${colors.reset}`);
      return false;
    }
  } catch (error) {
    console.log(`${colors.red}✗ Backend server is not running${colors.reset}`);
    console.log(`  Error: ${error.message}`);
    console.log(`  Please start the backend server with: cd backend && node server.js`);
    return false;
  }
}

// Sample data test
async function testSampleData() {
  console.log(`\n${colors.blue}Testing Sample Data...${colors.reset}`);

  try {
    const response = await makeRequest(`${API_BASE}/api/movies?limit=5`);
    if (response.statusCode === 200 && response.body.data) {
      const movies = response.body.data.movies || [];
      console.log(`${colors.green}✓ Found ${movies.length} sample movies${colors.reset}`);

      if (movies.length > 0) {
        console.log(`  Sample movies:`);
        movies.slice(0, 3).forEach(movie => {
          console.log(`    - ${movie.title} (${movie.genres?.join(', ')})`);
        });
      } else {
        console.log(`${colors.yellow}⚠️  No movies found. Run: node scripts/seedDatabase.js${colors.reset}`);
      }
    } else {
      console.log(`${colors.red}✗ Failed to fetch movies${colors.reset}`);
    }
  } catch (error) {
    console.log(`${colors.red}✗ Error fetching sample data: ${error.message}${colors.reset}`);
  }
}

// Performance test
async function performanceTest() {
  console.log(`\n${colors.blue}Running Performance Test...${colors.reset}`);

  const startTime = Date.now();
  const promises = [];

  // Make 10 concurrent requests
  for (let i = 0; i < 10; i++) {
    promises.push(makeRequest(`${API_BASE}/api/movies?page=${i + 1}&limit=5`));
  }

  try {
    const results = await Promise.all(promises);
    const endTime = Date.now();
    const duration = endTime - startTime;

    const successCount = results.filter(r => r.statusCode === 200).length;
    console.log(`${colors.green}✓ Performance test completed${colors.reset}`);
    console.log(`  Successful requests: ${successCount}/10`);
    console.log(`  Total time: ${duration}ms`);
    console.log(`  Average response time: ${Math.round(duration / 10)}ms`);
  } catch (error) {
    console.log(`${colors.red}✗ Performance test failed: ${error.message}${colors.reset}`);
  }
}

// Main execution
async function main() {
  console.log(`${colors.bold}${colors.blue}Netflix Clone - API Test Suite${colors.reset}`);
  console.log('=' .repeat(50));

  // Check backend status first
  const backendRunning = await checkBackendStatus();

  if (!backendRunning) {
    console.log(`\n${colors.yellow}Backend server is not running. Please start it first:${colors.reset}`);
    console.log(`  cd backend && node server.js`);
    process.exit(1);
  }

  // Test sample data
  await testSampleData();

  // Setup and run tests
  setupTests();
  await runAllTests();

  // Run performance test
  await performanceTest();

  console.log(`\n${colors.blue}Testing complete!${colors.reset}`);
  console.log(`Visit http://localhost:3000 to see the frontend`);
  console.log(`Visit http://localhost:5000/api/health to check API status`);
}

// Error handling
process.on('uncaughtException', (error) => {
  console.error(`${colors.red}Uncaught Exception: ${error.message}${colors.reset}`);
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  console.error(`${colors.red}Unhandled Rejection: ${error.message}${colors.reset}`);
  process.exit(1);
});

// Run the tests
main().catch(error => {
  console.error(`${colors.red}Test suite failed: ${error.message}${colors.reset}`);
  process.exit(1);
});
