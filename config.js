// User service settings
// The values come from the .env file next to this file (see .env.example).
// If a value is missing, the default after || is used.

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

const PORT = process.env.PORT || 3002;

// Addresses that may call this service (comma separated), '*' = anybody
const CLIENT_URL = process.env.CLIENT_URL || '*';

// Address of the MongoDB database
const MONGO_URL =
  process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/festo-parbaj';

// Secret key used to sign the login tokens
const JWT_SECRET = process.env.JWT_SECRET || 'change-this-jwt-secret';

// Shared key of the services: only a request with this key may save a match result
const SERVICE_KEY = process.env.SERVICE_KEY || 'change-this-service-key';

// How long a login token is valid
const TOKEN_EXPIRES_IN = '7d';

// Rules for usernames and passwords
const USERNAME_MIN = 3;
const USERNAME_MAX = 15;
const PASSWORD_MIN = 6;

// How many players the leaderboard shows, and how many recent matches the stats show
const LEADERBOARD_SIZE = 10;
const RECENT_MATCHES = 5;

module.exports = {
  PORT,
  CLIENT_URL,
  MONGO_URL,
  JWT_SECRET,
  SERVICE_KEY,
  TOKEN_EXPIRES_IN,
  USERNAME_MIN,
  USERNAME_MAX,
  PASSWORD_MIN,
  LEADERBOARD_SIZE,
  RECENT_MATCHES,
};
