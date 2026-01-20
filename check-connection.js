const http = require('http');
const { spawn } = require('child_process');
const path = require('path');

// Color codes for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

console.log(`${colors.blue}${colors.bold}Netflix Clone - Connection Test & Startup${colors.reset}`);
console.log('='.repeat(60));

// Test if port is available
function testPort(port, hostname = 'localhost') {
  return new Promise((resolve, reject) => {
    const server = http.createServer();

    server.listen(port, hostname, () => {
      server.close(() => {
        resolve(true); // Port is available
      });
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        resolve(false); // Port is in use
      } else {
        reject(err);
      }
    });
  });
}

// Test HTTP connection
function testConnection(url) {
  return new Promise((resolve, reject) => {
    const request = http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          data: data
        });
      });
    });

    request.on('error', (err) => {
      reject(err);
    });

    request.setTimeout(5000, () => {
      request.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

// Start a server
function startServer(serverPath, serverName, expectedPort) {
  return new Promise((resolve, reject) => {
    console.log(`${colors.yellow}Starting ${serverName}...${colors.reset}`);

    const serverProcess = spawn('node', ['server.js'], {
      cwd: serverPath,
      stdio: 'pipe',
      detached: false
    });

    let output = '';
    let started = false;

    serverProcess.stdout.on('data', (data) => {
      output += data.toString();
      console.log(`[${serverName}] ${data.toString().trim()}`);

      if (data.toString().includes(`port ${expectedPort}`) ||
          data.toString().includes(`localhost:${expectedPort}`)) {
        if (!started) {
          started = true;
          setTimeout(() => resolve(serverProcess), 2000);
        }
      }
    });

    serverProcess.stderr.on('data', (data) => {
      console.error(`[${serverName} ERROR] ${data.toString().trim()}`);
    });

    serverProcess.on('error', (error) => {
      console.error(`${colors.red}Failed to start ${serverName}: ${error.message}${colors.reset}`);
      reject(error);
    });

    serverProcess.on('exit', (code) => {
      if (code !== 0 && !started) {
        reject(new Error(`${serverName} exited with code ${code}`));
      }
    });

    // Timeout after 10 seconds
    setTimeout(() => {
      if (!started) {
        serverProcess.kill();
        reject(new Error(`${serverName} failed to start within 10 seconds`));
      }
    }, 10000);
  });
}

// Main execution
async function main() {
  try {
    console.log(`${colors.blue}Checking port availability...${colors.reset}`);

    // Check if ports are available
    const backendPortAvailable = await testPort(5000);
    const frontendPortAvailable = await testPort(3000);

    console.log(`Backend port 5000: ${backendPortAvailable ? colors.green + 'Available' : colors.yellow + 'In use'}${colors.reset}`);
    console.log(`Frontend port 3000: ${frontendPortAvailable ? colors.green + 'Available' : colors.yellow + 'In use'}${colors.reset}`);

    if (!backendPortAvailable) {
      console.log(`${colors.yellow}Port 5000 is already in use. Testing existing connection...${colors.reset}`);
      try {
        const result = await testConnection('http://localhost:5000');
        console.log(`${colors.green}✓ Backend server is already running and responding${colors.reset}`);
      } catch (error) {
        console.log(`${colors.red}✗ Port 5000 is occupied but not responding properly${colors.reset}`);
        console.log('You may need to kill the process using port 5000');
        return;
      }
    }

    if (!frontendPortAvailable) {
      console.log(`${colors.yellow}Port 3000 is already in use. Testing existing connection...${colors.reset}`);
      try {
        const result = await testConnection('http://localhost:3000');
        console.log(`${colors.green}✓ Frontend server is already running and responding${colors.reset}`);
      } catch (error) {
        console.log(`${colors.red}✗ Port 3000 is occupied but not responding properly${colors.reset}`);
        console.log('You may need to kill the process using port 3000');
        return;
      }
    }

    // Start servers if needed
    const servers = [];

    if (backendPortAvailable) {
      const backendPath = path.join(__dirname, 'backend');
      const backendServer = await startServer(backendPath, 'Backend', 5000);
      servers.push(backendServer);
    }

    if (frontendPortAvailable) {
      const frontendPath = path.join(__dirname, 'frontend');
      const frontendServer = await startServer(frontendPath, 'Frontend', 3000);
      servers.push(frontendServer);
    }

    console.log('\n' + '='.repeat(60));
    console.log(`${colors.green}${colors.bold}🎉 Netflix Clone is ready!${colors.reset}`);
    console.log('='.repeat(60));

    // Test connections
    console.log(`\n${colors.blue}Testing connections...${colors.reset}`);

    try {
      const backendTest = await testConnection('http://localhost:5000/api/health');
      console.log(`${colors.green}✓ Backend API: http://localhost:5000 (Status: ${backendTest.status})${colors.reset}`);
    } catch (error) {
      console.log(`${colors.red}✗ Backend API: http://localhost:5000 (Error: ${error.message})${colors.reset}`);
    }

    try {
      const frontendTest = await testConnection('http://localhost:3000');
      console.log(`${colors.green}✓ Frontend App: http://localhost:3000 (Status: ${frontendTest.status})${colors.reset}`);
    } catch (error) {
      console.log(`${colors.red}✗ Frontend App: http://localhost:3000 (Error: ${error.message})${colors.reset}`);
    }

    // Test sample data
    try {
      const moviesTest = await testConnection('http://localhost:5000/api/movies');
      const moviesData = JSON.parse(moviesTest.data);
      if (moviesData.data && moviesData.data.movies) {
        console.log(`${colors.green}✓ Sample data loaded: ${moviesData.data.movies.length} movies available${colors.reset}`);
      }
    } catch (error) {
      console.log(`${colors.yellow}⚠ Could not verify sample data: ${error.message}${colors.reset}`);
      console.log(`${colors.yellow}  Run: cd backend && node scripts/seedDatabase.js${colors.reset}`);
    }

    console.log('\n' + '='.repeat(60));
    console.log(`${colors.bold}🎬 Access your Netflix Clone:${colors.reset}`);
    console.log(`Frontend: ${colors.blue}http://localhost:3000${colors.reset}`);
    console.log(`Backend:  ${colors.blue}http://localhost:5000/api${colors.reset}`);
    console.log('\n' + '='.repeat(60));
    console.log(`${colors.bold}🔐 Login Credentials:${colors.reset}`);
    console.log(`Admin:    admin@netflix.com / admin123456`);
    console.log(`User:     john@example.com / password123`);
    console.log('='.repeat(60));

    console.log(`\n${colors.yellow}Press Ctrl+C to stop all servers${colors.reset}\n`);

    // Keep the process alive and handle cleanup
    process.on('SIGINT', () => {
      console.log(`\n${colors.yellow}Shutting down servers...${colors.reset}`);
      servers.forEach(server => {
        if (server && server.kill) {
          server.kill();
        }
      });
      process.exit(0);
    });

    // Keep the process running
    setInterval(() => {}, 1000);

  } catch (error) {
    console.error(`${colors.red}${colors.bold}Error: ${error.message}${colors.reset}`);

    if (error.message.includes('ENOENT')) {
      console.log(`\n${colors.yellow}Troubleshooting:${colors.reset}`);
      console.log('1. Make sure you are in the netflix-clone directory');
      console.log('2. Check that backend/server.js and frontend/server.js exist');
      console.log('3. Run: cd backend && npm install');
    }

    process.exit(1);
  }
}

// Run the main function
main().catch(error => {
  console.error(`${colors.red}Startup failed: ${error.message}${colors.reset}`);
  process.exit(1);
});
