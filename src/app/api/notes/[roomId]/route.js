import { NextResponse } from 'next/server'
import { MongoClient, ObjectId } from 'mongodb'

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017'
const dbName = 'chatapp'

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
    
    return NextResponse.json({ notes })
  } catch (error) {
    console.error('Error fetching notes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch notes' },
      { status: 500 }
    )
  }
}

// POST - Add a new note
export async function POST(request, { params }) {
  try {
    const { roomId } = params
    const { content, author, authorId } = await request.json()
    
    if (!content || !author) {
      return NextResponse.json(
        { error: 'Content and author are required' },
        { status: 400 }
      )
    }
    
    const { client, db } = await connectToDatabase()
    
    const newNote = {
      roomId,
      content,
      author,
      authorId,
      createdAt: new Date(),
    }
    
    const result = await db.collection('notes').insertOne(newNote)
    
    // Get the inserted note with the generated _id
    const insertedNote = await db
      .collection('notes')
      .findOne({ _id: result.insertedId })
    
    await client.close()
    
    return NextResponse.json({ note: insertedNote })
  } catch (error) {
    console.error('Error adding note:', error)
    return NextResponse.json(
      { error: 'Failed to add note' },
      { status: 500 }
    )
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
      return NextResponse.json(
        { error: 'Only admins can delete notes' },
        { status: 403 }
      )
    }
    
    if (!noteId) {
      return NextResponse.json(
        { error: 'Note ID is required' },
        { status: 400 }
      )
    }
    
    const { client, db } = await connectToDatabase()
    
    const result = await db.collection('notes').deleteOne({
      _id: new ObjectId(noteId),
      roomId,
    })
    
    await client.close()
    
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Note not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({ message: 'Note deleted successfully' })
  } catch (error) {
    console.error('Error deleting note:', error)
    return NextResponse.json(
      { error: 'Failed to delete note' },
      { status: 500 }
    )
  }
}
