import { google } from 'googleapis';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local', quiet: true });

const requiredVariables = [
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GOOGLE_REFRESH_TOKEN',
];
const missingVariables = requiredVariables.filter((name) => !process.env[name]);

if (missingVariables.length > 0) {
  console.error(`Missing required environment variables: ${missingVariables.join(', ')}`);
  process.exit(1);
}

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);
oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
});

try {
  const { token } = await oauth2Client.getAccessToken();
  if (!token) {
    console.error('Google OAuth refresh failed: Google returned no access token.');
    process.exitCode = 1;
  } else {
    console.log('Google OAuth refresh succeeded. Access token was not displayed.');
  }
} catch (error) {
  const providerError = error?.response?.data?.error;
  const providerCode =
    typeof providerError === 'string'
      ? providerError
      : providerError?.errors?.[0]?.reason;
  const errorCode =
    typeof providerCode === 'string' && /^[A-Za-z0-9_-]+$/.test(providerCode)
      ? providerCode
      : 'unknown';
  const status = error?.response?.status;
  const statusText = Number.isInteger(status) ? ` (HTTP ${status})` : '';

  console.error(`Google OAuth refresh failed: ${errorCode}${statusText}.`);
  process.exitCode = 1;
}
