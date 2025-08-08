import { NextResponse } from 'next/server'
import { google } from 'googleapis'

// Initialize Google Auth
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  'http://localhost:3000/auth/callback'
)

// Set refresh token
oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN
})

// Initialize Google Drive API
const drive = google.drive({ version: 'v3', auth: oauth2Client })

const NOTES_FOLDER_NAME = 'Chat App Notes'

// Helper function to get notes folder
async function getNotesFolder() {
  try {
    const response = await drive.files.list({
      q: `name='${NOTES_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder'`,
      fields: 'files(id, name)',
    })

    return response.data.files.length > 0 ? response.data.files[0].id : null
  } catch (error) {
    console.error('Error finding notes folder:', error)
    return null
  }
}

// GET - Fetch all notes for admin from Google Drive
export async function GET() {
  try {
    const folderId = await getNotesFolder()
    
    if (!folderId) {
      return NextResponse.json({ notes: [] })
    }
    
    // Search for all files in the notes folder
    const response = await drive.files.list({
      q: `'${folderId}' in parents`,
      fields: 'files(id, name, createdTime, modifiedTime, size)',
      orderBy: 'createdTime desc',
      pageSize: 100,
    })

    const noteFiles = response.data.files || []
    const notes = []

    // Read content of each note file
    for (const file of noteFiles) {
      try {
        const contentResponse = await drive.files.get({
          fileId: file.id,
          alt: 'media',
        })

        // Parse filename to extract room and author info
        const nameMatch = file.name.match(/\[Room-([^\]]+)\]\s*-\s*(.+)\s*-\s*(.+)\.txt/)
        const roomId = nameMatch ? nameMatch[1] : 'Unknown'
        const author = nameMatch ? nameMatch[2] : 'Unknown'
        const content = contentResponse.data

        notes.push({
          id: file.id,
          content: content,
          author: author,
          roomId: roomId,
          createdAt: file.createdTime,
          modifiedAt: file.modifiedTime,
          size: file.size || 0,
        })
      } catch (error) {
        console.error(`Error reading file ${file.id}:`, error)
        // Add entry even if content can't be read
        const nameMatch = file.name.match(/\[Room-([^\]]+)\]\s*-\s*(.+)\s*-\s*(.+)\.txt/)
        notes.push({
          id: file.id,
          content: '[Error reading content]',
          author: nameMatch ? nameMatch[2] : 'Unknown',
          roomId: nameMatch ? nameMatch[1] : 'Unknown',
          createdAt: file.createdTime,
          modifiedAt: file.modifiedTime,
          size: file.size || 0,
        })
      }
    }

    return NextResponse.json({ notes })
  } catch (error) {
    console.error('Error fetching admin notes from Google Drive:', error)
    return NextResponse.json(
      { error: 'Failed to fetch notes from Google Drive' },
      { status: 500 }
    )
  }
}
