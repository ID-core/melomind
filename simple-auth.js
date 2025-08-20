// console.log(' Google Drive Setup Helper\n');

// console.log(' Step 1: Go to Google Cloud Console');
// console.log('   https://console.cloud.google.com/\n');

// console.log(' Step 2: Create a new project or select existing one\n');

// console.log(' Step 3: Enable Google Drive API');
// console.log('   - Go to "APIs & Services" → "Library"');
// console.log('   - Search for "Google Drive API"');
// console.log('   - Click and press "Enable"\n');

// console.log(' Step 4: Create OAuth Credentials');
// console.log('   - Go to "APIs & Services" → "Credentials"');
// console.log('   - Click "Create Credentials" → "OAuth client ID"');
// console.log('   - Choose "Desktop application"');
// console.log('   - Name it "Chat App Notes"');
// console.log('   - Click "Create"\n');

// console.log(' Step 5: Copy the Client ID and Secret');
// console.log('   - Download the JSON file or copy the values');
// console.log('   - Update the credentials in the script below\n');

// console.log(' Step 6: Run the authorization');
// console.log('   Once you have the new credentials, update them in this file and run it again.\n');

// Temporary placeholder - user needs to update these
const CLIENT_ID = 'your-new-client-id-here';
const CLIENT_SECRET = 'your-new-client-secret-here';

if (CLIENT_ID === 'your-new-client-id-here') {
  console.log('  Please update the CLIENT_ID and CLIENT_SECRET in this file first!');
  console.log('  Get them from Google Cloud Console after creating OAuth credentials.');
} else {
  // This will run once user updates the credentials
  const authUrl = `https://accounts.google.com/o/oauth2/auth?client_id=${CLIENT_ID}&redirect_uri=urn:ietf:wg:oauth:2.0:oob&scope=https://www.googleapis.com/auth/drive.file%20https://www.googleapis.com/auth/drive.appdata&response_type=code&access_type=offline&prompt=consent`;

  console.log(' Authorization URL:');
  console.log(authUrl);
  console.log('\n Visit this URL, authorize, and copy the code.');
}
