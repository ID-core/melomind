const { google } = require('googleapis');
const readline = require('readline');

// Your desktop app credentials
const CLIENT_ID = '995072336451-m7tj4bin7qhc50evrkapje6gn122d5um.apps.googleusercontent.com';
const CLIENT_SECRET = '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';

const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  'urn:ietf:wg:oauth:2.0:oob'
);

console.log('🚀 Final Google Drive Authorization\n');

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: [
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/drive.appdata'
  ],
  prompt: 'consent'
});

console.log('🔗 Click this URL:');
console.log(authUrl);
console.log('\n📋 After authorization, paste the code here:\n');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Authorization code: ', async (code) => {
  try {
    const { tokens } = await oauth2Client.getToken(code.trim());
    
    console.log('\n✅ SUCCESS! Update your .env.local:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
  rl.close();
});
