import https from "https";
import querystring from "querystring";

// Your current credentials
const CLIENT_ID =
  "995072336451-m7tj4bin7qhc50evrkapje6gn122d5um.apps.googleusercontent.com";
const CLIENT_SECRET = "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";
const CURRENT_REFRESH_TOKEN =
  "1//0gcxYJv3frs1tCgYIARAAGBASNwF-L9Irm0T9RYwOBkWXi_dI1ajvuSvjM3AAJuSMOSXc5jWj1RfCQC7hAQTPMjmkw6lGmBmBXhek";

console.log(" Refreshing Google Drive token...");

const postData = querystring.stringify({
  client_id: CLIENT_ID,
  client_secret: CLIENT_SECRET,
  refresh_token: CURRENT_REFRESH_TOKEN,
  grant_type: "refresh_token",
});

const options = {
  hostname: "oauth2.googleapis.com",
  port: 443,
  path: "/token",
  method: "POST",
  headers: {
    "Content-Type": "application/x-www-form-urlencoded",
    "Content-Length": Buffer.byteLength(postData),
  },
};

const req = https.request(options, (res) => {
  let data = "";

  res.on("data", (chunk) => {
    data += chunk;
  });

  res.on("end", () => {
    try {
      const response = JSON.parse(data);

      if (response.error) {
        console.log(" Token refresh failed:", response.error);
        console.log("   Description:", response.error_description);
        console.log(
          "\n You may need to re-authorize. The refresh token might be expired."
        );
      } else {
        console.log("\n Token refreshed successfully!");
        console.log(
          "🔑 New Access Token:",
          response.access_token.substring(0, 20) + "..."
        );
        console.log(" Expires in:", response.expires_in, "seconds");
        console.log(
          "\n Your refresh token is still valid. The API should work now."
        );
      }
    } catch (error) {
      console.log(" Error parsing response:", error.message);
      console.log("Raw response:", data);
    }
  });
});

req.on("error", (error) => {
  console.log(" Request error:", error.message);
});

req.write(postData);
req.end();
