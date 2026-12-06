import { google } from 'googleapis';
import readline from 'readline';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import dotenv from 'dotenv';

const envPath = resolve(process.cwd(), '.env.local');
dotenv.config({ path: envPath });

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = 'http://localhost:3000/auth/callback';

const missing = [];
if (!CLIENT_ID) missing.push('GOOGLE_CLIENT_ID');
if (!CLIENT_SECRET) missing.push('GOOGLE_CLIENT_SECRET');
if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}

const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI
);

const SCOPES = ['https://www.googleapis.com/auth/drive'];

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
  prompt: 'consent',
});

console.log('Authorize this app by visiting this URL:\n', authUrl);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question('\nEnter the code from that page here: ', async (code) => {
  try {
    const { tokens } = await oauth2Client.getToken(code);
    if (!tokens.refresh_token) {
      throw new Error('Google did not return a refresh token.');
    }

    const envFile = await readFile(envPath, 'utf8');
    const refreshTokenEntry = `GOOGLE_REFRESH_TOKEN=${JSON.stringify(tokens.refresh_token)}`;
    const refreshTokenPattern = /^\s*(?:export\s+)?GOOGLE_REFRESH_TOKEN\s*=.*$/m;
    const updatedEnvFile = refreshTokenPattern.test(envFile)
      ? envFile.replace(refreshTokenPattern, refreshTokenEntry)
      : `${envFile}${envFile.endsWith('\n') ? '' : '\n'}${refreshTokenEntry}\n`;

    await writeFile(envPath, updatedEnvFile);
    console.log('Updated GOOGLE_REFRESH_TOKEN in .env.local. Keep that file private.');
  } catch (error) {
    const responseError = error?.response?.data?.error;
    const providerCode =
      typeof responseError === 'string'
        ? responseError
        : responseError?.errors?.[0]?.reason;
    const errorCode =
      error?.message === 'Google did not return a refresh token.'
        ? 'NO_REFRESH_TOKEN'
        : typeof providerCode === 'string' && /^[A-Za-z0-9_-]+$/.test(providerCode)
          ? providerCode
          : typeof error?.code === 'string' &&
              /^[A-Za-z0-9_-]+$/.test(error.code)
            ? error.code
            : 'unknown';
    const status = error?.response?.status;
    const statusText = Number.isInteger(status) ? ` (HTTP ${status})` : '';

    console.error(`OAuth refresh-token generation failed: ${errorCode}${statusText}.`);
    process.exitCode = 1;
  } finally {
    rl.close();
  }
});
