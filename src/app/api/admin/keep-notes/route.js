import { NextResponse } from 'next/server'
import { google } from 'googleapis'

const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'https://melomind-delta.vercel.app',
]

function getCorsOrigin(request) {
  const origin = request.headers.get('origin')
  return ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[1]
}

function withCors(response, request) {
  response.headers.set('Access-Control-Allow-Origin', getCorsOrigin(request))
  response.headers.set('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.headers.set('Vary', 'Origin')
  return response
}

function corsJson(data, init, request) {
  return withCors(NextResponse.json(data, init), request)
}

export async function OPTIONS(request) {
  return withCors(new NextResponse(null, { status: 204 }), request)
}

// Helper function to create authenticated OAuth client
function getAuthenticatedClient() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    'urn:ietf:wg:oauth:2.0:oob'
  )

  // Set refresh token
  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN
  })

  return oauth2Client
}

// Initialize Google Drive API
function getDriveClient() {
  const auth = getAuthenticatedClient()
  return google.drive({ version: 'v3', auth })
}

const NOTES_FOLDER_NAME = 'Chat App Notes'

// Helper function to get or create notes folder
async function getOrCreateNotesFolder() {
  try {
    const drive = getDriveClient()
    
    // Search for existing folder
    const response = await drive.files.list({
      q: `name='${NOTES_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder'`,
      fields: 'files(id, name)',
    })

    if (response.data.files.length > 0) {
      return response.data.files[0].id
    }

    // Create folder if it doesn't exist
    const folderResponse = await drive.files.create({
      requestBody: {
        name: NOTES_FOLDER_NAME,
        mimeType: 'application/vnd.google-apps.folder',
      },
      fields: 'id',
    })

    return folderResponse.data.id
  } catch (error) {
    console.error('Error managing notes folder:', error)
    throw error
  }
}

// Helper function to get or create shared text document for room
async function getOrCreateRoomTextDoc(roomId) {
  try {
    const drive = getDriveClient()
    const folderId = await getOrCreateNotesFolder()
    
    // Look for existing Google Doc for this room
    const docName = `Room ${roomId} - Collaborative Notes`;
    const response = await drive.files.list({
      q: `'${folderId}' in parents and name='${docName}' and mimeType='application/vnd.google-apps.document'`,
      fields: 'files(id, name, webViewLink)',
    });

    if (response.data.files.length > 0) {
      return {
        id: response.data.files[0].id,
        webViewLink: response.data.files[0].webViewLink
      };
    }

    // Create new Google Doc if it doesn't exist
    const docResponse = await drive.files.create({
      requestBody: {
        name: docName,
        parents: [folderId],
        mimeType: 'application/vnd.google-apps.document',
        description: `Collaborative notes for room ${roomId}`,
      },
      fields: 'id, webViewLink',
    });

    // Make the document publicly editable (anyone with link can edit)
    await drive.permissions.create({
      fileId: docResponse.data.id,
      requestBody: {
        role: 'writer',
        type: 'anyone',
      },
    });

    // Optionally, you can add initial content using Google Docs API if needed

    return {
      id: docResponse.data.id,
      webViewLink: docResponse.data.webViewLink
    };
  } catch (error) {
    console.error('Error managing room text document:', error)
    throw error
  }
}

// GET - Get notes content for in-app editing
export async function GET(request, { params }) {
  try {
    const { roomId } = await params
    
    const docInfo = await getOrCreateRoomTextDoc(roomId)
    const drive = getDriveClient()
    
    // Read the current content of the document
    const contentResponse = await drive.files.get({
      fileId: docInfo.id,
      alt: 'media',
    })

    const content = contentResponse.data || ''
    
    return corsJson({ 
      content: content,
      googleDocLink: docInfo.webViewLink,
      docId: docInfo.id,
      roomId: roomId
    }, undefined, request)
  } catch (error) {
    console.error('Error getting notes content:', error)
    return corsJson(
      { error: 'Failed to get notes content' },
      { status: 500 },
      request
    )
  }
}

// POST - Update notes content and sync to Google Drive
export async function POST(request, { params }) {
  try {
    const { roomId } = await params;
    const { content } = await request.json();

    if (content === undefined || content === null) {
      return corsJson(
        { error: 'Content is required' },
        { status: 400 },
        request
      );
    }

    const docInfo = await getOrCreateRoomTextDoc(roomId);
    const drive = getDriveClient();

    // Fetch current content
    const currentContentResponse = await drive.files.get({
      fileId: docInfo.id,
      alt: 'media',
    });
    const currentContent = currentContentResponse.data || '';

    // Only update if content is different
    if (currentContent === content) {
      return corsJson({
        success: true,
        googleDocLink: docInfo.webViewLink,
        docId: docInfo.id,
        roomId: roomId,
        message: 'No changes to save.'
      }, undefined, request);
    }

    // Update the document content
    await drive.files.update({
      fileId: docInfo.id,
      media: {
        mimeType: 'text/plain',
        body: content,
      },
    });

    return corsJson({
      success: true,
      googleDocLink: docInfo.webViewLink,
      docId: docInfo.id,
      roomId: roomId,
      message: 'Notes updated successfully'
    }, undefined, request);
  } catch (error) {
    console.error('Error updating notes content:', error);
    return corsJson(
      { error: 'Failed to update notes content' },
      { status: 500 },
      request
    );
  }
}

// DELETE - Delete a note from Google Drive (admin only)
export async function DELETE(request) {
  try {
    const drive = getDriveClient()
    const url = new URL(request.url)
    const noteId = url.searchParams.get('noteId')
    const isAdmin = url.searchParams.get('isAdmin') === 'true'
    
    if (!isAdmin) {
      return corsJson(
        { error: 'Only admins can delete notes' },
        { status: 403 },
        request
      )
    }
    
    if (!noteId) {
      return corsJson(
        { error: 'Note ID is required' },
        { status: 400 },
        request
      )
    }

    // Delete file from Google Drive
    await drive.files.delete({
      fileId: noteId
    })
    
    return corsJson({ message: 'Note deleted successfully' }, undefined, request)
  } catch (error) {
    console.error('Error deleting note from Google Drive:', error)
    return corsJson(
      { error: 'Failed to delete note from Google Drive' },
      { status: 500 },
      request
    )
  }
}
