// Loads optional settings from server/.env, if that file exists. Nothing in it
// is required: without it the app runs and finds details by their labels.
const path = require('path');

try {
  process.loadEnvFile(path.join(__dirname, '.env'));
} catch (error) {
  if (error.code !== 'ENOENT') console.error(`Could not read server/.env: ${error.message}`);
}

// An empty key would stop the Claude SDK from looking for other sign-ins.
if (!process.env.ANTHROPIC_API_KEY) delete process.env.ANTHROPIC_API_KEY;
