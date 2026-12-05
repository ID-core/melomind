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
    throw new Error('Google returned no access token.');
  }

  console.log('Google OAuth refresh succeeded. Access token was not displayed.');
} catch (error) {
  const errorCode = error && typeof error === 'object' && 'code' in error
    ? error.code
    : undefined;
  console.error(
    'Google OAuth refresh failed.',
    errorCode ? `Error code: ${errorCode}` : 'Check OAuth settings and connectivity.'
  );
  process.exitCode = 1;
}
