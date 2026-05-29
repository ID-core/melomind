import { NextResponse } from 'next/server'
import { MongoClient, ObjectId } from 'mongodb'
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

function getGoogleEnvConfig() {
  const missing = []

  if (!process.env.GOOGLE_CLIENT_ID) missing.push('GOOGLE_CLIENT_ID')
  if (!process.env.GOOGLE_CLIENT_SECRET) missing.push('GOOGLE_CLIENT_SECRET')
  if (!process.env.GOOGLE_REFRESH_TOKEN) missing.push('GOOGLE_REFRESH_TOKEN')

  if (missing.length > 0) {
    const message = `Missing Google Drive env vars: ${missing.join(', ')}`
    console.error(message)
    throw new Error(message)
  }

  return {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
  }
}


const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017'
const dbName = 'chatapp'

// Google Drive helpers (copied from keep-notes)
function getAuthenticatedClient() {
  const { clientId, clientSecret, refreshToken } = getGoogleEnvConfig()
  const oauth2Client = new google.auth.OAuth2(
    clientId,
    clientSecret,
    'urn:ietf:wg:oauth:2.0:oob'
  )
  oauth2Client.setCredentials({
    refresh_token: refreshToken
  })
  return oauth2Client;
}

function getDriveClient() {
  const auth = getAuthenticatedClient();
  return google.drive({ version: 'v3', auth });
}

const NOTES_FOLDER_NAME = 'Chat App Notes';

async function getOrCreateNotesFolder() {
  const drive = getDriveClient();
  const response = await drive.files.list({
    q: `name='${NOTES_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder'`,
    fields: 'files(id, name)',
  });
  if (response.data.files.length > 0) {
    return response.data.files[0].id;
  }
  const folderResponse = await drive.files.create({
    requestBody: {
      name: NOTES_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
    },
    fields: 'id',
  });
  return folderResponse.data.id;
}

async function getOrCreateRoomTextDoc(roomId) {
  const drive = getDriveClient();
  const folderId = await getOrCreateNotesFolder();
  const docName = `Room ${roomId} - Collaborative Notes.txt`;
  const response = await drive.files.list({
    q: `'${folderId}' in parents and name='${docName}'`,
    fields: 'files(id, name, webViewLink)',
  });
  if (response.data.files.length > 0) {
    return {
      id: response.data.files[0].id,
      webViewLink: response.data.files[0].webViewLink
    };
  }
  const initialContent = `Room ${roomId} - Collaborative Notes\n\n--- Start adding your notes here ---\n\n`;
  const docResponse = await drive.files.create({
    requestBody: {
      name: docName,
      parents: [folderId],
      mimeType: 'text/plain',
    },
    media: {
      mimeType: 'text/plain',
      body: initialContent,
    },
    fields: 'id, webViewLink',
  });
  await drive.permissions.create({
    fileId: docResponse.data.id,
    requestBody: {
      role: 'writer',
      type: 'anyone',
    },
  });
  return {
    id: docResponse.data.id,
    webViewLink: docResponse.data.webViewLink
  };
}

async function connectToDatabase() {
  const client = new MongoClient(uri)
  await client.connect()
  return { client, db: client.db(dbName) }
}

// GET - Fetch notes for a room
export async function GET(request, { params }) {
  try {
    const { roomId } = params
    const { client, db } = await connectToDatabase()
    
    const notes = await db
      .collection('notes')
      .find({ roomId })
      .sort({ createdAt: 1 })
      .toArray()
    
    await client.close()
    
    return corsJson({ notes }, undefined, request)
  } catch (error) {
    console.error('Error fetching notes:', error)
    return corsJson(
      { error: 'Failed to fetch notes' },
      { status: 500 },
      request
    )
  }
}

// POST - Add a new note
export async function POST(request, { params }) {
  try {
    const { roomId } = params;
    const { content, author, authorId } = await request.json();

    if (!content || !author) {
      return NextResponse.json(
        { error: 'Content and author are required' },
        { status: 400 }
      );
    }

    // Save to MongoDB
    const { client, db } = await connectToDatabase();
    const newNote = {
      roomId,
      content,
      author,
      authorId,
      createdAt: new Date(),
    };
    const result = await db.collection('notes').insertOne(newNote);
    const insertedNote = await db.collection('notes').findOne({ _id: result.insertedId });
    await client.close();

    // Sync to Google Drive (append to room file)
    try {
      const docInfo = await getOrCreateRoomTextDoc(roomId);
      const drive = getDriveClient();
      // Fetch current content
      const contentResponse = await drive.files.get({
        fileId: docInfo.id,
        alt: 'media',
      });
      const prevContent = contentResponse.data || '';
      // Append new note
      const noteText = `\n---\n${author} (${new Date().toLocaleString()}):\n${content}\n`;
      const updatedContent = prevContent + noteText;
      await drive.files.update({
        fileId: docInfo.id,
        media: {
          mimeType: 'text/plain',
          body: updatedContent,
        },
      });
    } catch (err) {
      console.error('Google Drive sync failed:', err);
      // Don't fail the request if Drive sync fails
    }

    return corsJson({ note: insertedNote }, undefined, request)
  } catch (error) {
    console.error('Error adding note:', error);
    return corsJson(
      { error: 'Failed to add note' },
      { status: 500 },
      request
    );
  }
}

// DELETE - Delete a note (admin only)
export async function DELETE(request, { params }) {
  try {
    const { roomId } = params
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
    
    const { client, db } = await connectToDatabase()
    
    const result = await db.collection('notes').deleteOne({
      _id: new ObjectId(noteId),
      roomId,
    })
    
    await client.close()
    
    if (result.deletedCount === 0) {
      return corsJson(
        { error: 'Note not found' },
        { status: 404 },
        request
      )
    }
    
    return corsJson({ message: 'Note deleted successfully' }, undefined, request)
  } catch (error) {
    console.error('Error deleting note:', error)
    return corsJson(
      { error: 'Failed to delete note' },
      { status: 500 },
      request
    )
  }
}
