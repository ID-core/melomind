const { google } = require('googleapis');
const readline = require('readline');

// Your NEW credentials (Desktop Application)
const CLIENT_ID = '995072336451-m7tj4bin7qhc50evrkapje6gn122d5um.apps.googleusercontent.com';
const CLIENT_SECRET = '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';
const REDIRECT_URI = 'urn:ietf:wg:oauth:2.0:oob';

const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI
);

// Generate the auth URL
console.log('🚀 Google Drive Authorization (Desktop App)\n');

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: [
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/drive.appdata'
  ],
  prompt: 'consent'
});

console.log('🔗 Step 1: Visit this URL to authorize:');
console.log(authUrl);
console.log('\n📋 After authorization, you\'ll see a page with an authorization code.');
console.log('📋 Copy that code and paste it below.\n');

// Get the authorization code from user
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('🔸 Paste the authorization code here: ', async (code) => {
  try {
    if (!code || code.trim().length === 0) {
      console.log('❌ Error: No authorization code provided');
      process.exit(1);
    }
    
    console.log('\n🔄 Exchanging authorization code for tokens...');
    
    // Exchange authorization code for tokens
    const { tokens } = await oauth2Client.getToken(code.trim());
    
    if (!tokens.refresh_token) {
      console.log('⚠️  No refresh token received. This might happen if you\'ve already authorized this app.');
      console.log('💡 Try revoking access at https://myaccount.google.com/permissions and try again.');
    }
    
    console.log('\n✅ Success! Here are your tokens:');
    console.log('\n📝 Update your .env.local file with these values:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`GOOGLE_CLIENT_ID=${CLIENT_ID}`);
    console.log(`GOOGLE_CLIENT_SECRET=${CLIENT_SECRET}`);
    console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token || 'REFRESH_TOKEN_NOT_RECEIVED'}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    if (tokens.refresh_token) {
      console.log('\n🎉 Setup complete! You can now use Google Drive integration.');
    } else {
      console.log('\n⚠️  Please revoke access and try again to get a refresh token.');
    }
    
  } catch (error) {
    console.log('❌ Error getting tokens:', error.message);
    
    if (error.message.includes('invalid_grant')) {
      console.log('\n💡 The authorization code might be expired or already used.');
      console.log('💡 Please run the script again and get a fresh code.');
    } else if (error.message.includes('invalid_client')) {
      console.log('\n💡 The client credentials might be incorrect.');
      console.log('💡 Please check your Google Cloud Console setup.');
    }
  }
  
  rl.close();
});
