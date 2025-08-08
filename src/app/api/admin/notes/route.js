import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017'
const dbName = 'chatapp'

async function connectToDatabase() {
  const client = new MongoClient(uri)
  await client.connect()
  return { client, db: client.db(dbName) }
}

// GET - Fetch all notes for admin
export async function GET() {
  try {
    const { client, db } = await connectToDatabase()
    
    const notes = await db
      .collection('notes')
      .find({})
      .sort({ createdAt: -1 })
      .toArray()
    
    await client.close()
    
    return NextResponse.json({ notes })
  } catch (error) {
    console.error('Error fetching admin notes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch notes' },
      { status: 500 }
    )
  }
}
