import { google } from 'googleapis';
import readline from 'readline';

// Replace these with your actual credentials:
const CLIENT_ID = '995072336451-ivcg6g23r1e9262dobl6k56qvv8p27qu.apps.googleusercontent.com';
const CLIENT_SECRET = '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';
const REDIRECT_URI = 'http://localhost:3000/auth/callback';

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

console.log('Authorize this app by visiting this url:\n', authUrl);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question('\nEnter the code from that page here: ', async (code) => {
  try {
    const { tokens } = await oauth2Client.getToken(code);
    console.log('\nYour refresh token is:\n', tokens.refresh_token);
    rl.close();
  } catch (err) {
    console.error('Error retrieving access token', err);
    rl.close();
  }
});