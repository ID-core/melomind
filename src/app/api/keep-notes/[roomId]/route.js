import { NextResponse } from "next/server";
import { google } from "googleapis";

function getGoogleEnvConfig() {
  const missing = [];

  if (!process.env.GOOGLE_CLIENT_ID) missing.push("GOOGLE_CLIENT_ID");
  if (!process.env.GOOGLE_CLIENT_SECRET) missing.push("GOOGLE_CLIENT_SECRET");
  if (!process.env.GOOGLE_REFRESH_TOKEN) missing.push("GOOGLE_REFRESH_TOKEN");

  if (missing.length > 0) {
    const message = `Missing Google Drive env vars: ${missing.join(", ")}`;
    console.error(message);
    throw new Error(message);
  }

  return {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
  };
}

// Helper function to create authenticated OAuth client
function getAuthenticatedClient() {
  const { clientId, clientSecret, refreshToken } = getGoogleEnvConfig();
  const oauth2Client = new google.auth.OAuth2(
    clientId,
    clientSecret,
    "urn:ietf:wg:oauth:2.0:oob"
  );

  // Set refresh token
  oauth2Client.setCredentials({
    refresh_token: refreshToken,
  });

  return oauth2Client;
}

// Initialize Google Drive API
function getDriveClient() {
  const auth = getAuthenticatedClient();
  return google.drive({ version: "v3", auth });
}

const NOTES_FOLDER_NAME = "Chat App Notes";

// Helper function to get or create notes folder
async function getOrCreateNotesFolder() {
  try {
    const drive = getDriveClient();

    // Search for existing folder
    const response = await drive.files.list({
      q: `name='${NOTES_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder'`,
      fields: "files(id, name)",
    });

    if (response.data.files.length > 0) {
      return response.data.files[0].id;
    }

    // Create folder if it doesn't exist
    const folderResponse = await drive.files.create({
      requestBody: {
        name: NOTES_FOLDER_NAME,
        mimeType: "application/vnd.google-apps.folder",
      },
      fields: "id",
    });

    return folderResponse.data.id;
  } catch (error) {
    console.error("Error managing notes folder:", error);
    throw error;
  }
}

// Helper function to get or create shared text document for room
async function getOrCreateRoomTextDoc(roomId) {
  try {
    const drive = getDriveClient();
    const folderId = await getOrCreateNotesFolder();

    // Look for existing text document for this room
    const docName = `Room ${roomId} - Collaborative Notes.txt`;
    const response = await drive.files.list({
      q: `'${folderId}' in parents and name='${docName}'`,
      fields: "files(id, name, webViewLink)",
    });

    if (response.data.files.length > 0) {
      return {
        id: response.data.files[0].id,
        webViewLink: response.data.files[0].webViewLink,
      };
    }

    // Create new text document if it doesn't exist
    const initialContent = `Room ${roomId} - Collaborative Notes

Welcome to the collaborative notes for this room!

Everyone with the link can edit this document. Add your notes below:

--- Start adding your notes here ---

`;

    const docResponse = await drive.files.create({
      requestBody: {
        name: docName,
        parents: [folderId],
        mimeType: "text/plain",
      },
      media: {
        mimeType: "text/plain",
        body: initialContent,
      },
      fields: "id, webViewLink",
    });

    // Make the document publicly editable (anyone with link can edit)
    await drive.permissions.create({
      fileId: docResponse.data.id,
      requestBody: {
        role: "writer",
        type: "anyone",
      },
    });

    return {
      id: docResponse.data.id,
      webViewLink: docResponse.data.webViewLink,
    };
  } catch (error) {
    console.error("Error managing room text document:", error);
    throw error;
  }
}

// GET - Get notes content for in-app editing
export async function GET(request, { params }) {
  try {
    const { roomId } = await params;

    const docInfo = await getOrCreateRoomTextDoc(roomId);
    const drive = getDriveClient();

    // Read the current content of the document
    const contentResponse = await drive.files.get({
      fileId: docInfo.id,
      alt: "media",
    });

    const content = contentResponse.data || "";

    return NextResponse.json({
      content: content,
      googleDocLink: docInfo.webViewLink,
      docId: docInfo.id,
      roomId: roomId,
    });
  } catch (error) {
    console.error("Error getting notes content:", error);
    return NextResponse.json(
      { error: "Failed to get notes content" },
      { status: 500 }
    );
  }
}

// POST - Update notes content and sync to Google Drive
export async function POST(request, { params }) {
  try {
    const { roomId } = await params;
    const { content } = await request.json();

    if (content === undefined || content === null) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    const docInfo = await getOrCreateRoomTextDoc(roomId);
    const drive = getDriveClient();

    // Update the document content
    await drive.files.update({
      fileId: docInfo.id,
      media: {
        mimeType: "text/plain",
        body: content,
      },
    });

    return NextResponse.json({
      success: true,
      googleDocLink: docInfo.webViewLink,
      docId: docInfo.id,
      roomId: roomId,
      message: "Notes updated successfully",
    });
  } catch (error) {
    console.error("Error updating notes content:", error);
    return NextResponse.json(
      { error: "Failed to update notes content" },
      { status: 500 }
    );
  }
}

// DELETE - Delete a note from Google Drive (admin only)
export async function DELETE(request) {
  try {
    const drive = getDriveClient();
    const url = new URL(request.url);
    const noteId = url.searchParams.get("noteId");
    const isAdmin = url.searchParams.get("isAdmin") === "true";

    if (!isAdmin) {
      return NextResponse.json(
        { error: "Only admins can delete notes" },
        { status: 403 }
      );
    }

    if (!noteId) {
      return NextResponse.json(
        { error: "Note ID is required" },
        { status: 400 }
      );
    }

    // Delete file from Google Drive
    await drive.files.delete({
      fileId: noteId,
    });

    return NextResponse.json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error("Error deleting note from Google Drive:", error);
    return NextResponse.json(
      { error: "Failed to delete note from Google Drive" },
      { status: 500 }
    );
  }
}