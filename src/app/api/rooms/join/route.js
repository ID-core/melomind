import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

export async function POST(request) {
  try {
    const { roomCode, password } = await request.json();
    
    await client.connect();
    const db = client.db('final'); // Changed from 'chatapp' to 'final' to match your MongoDB URI
    const collection = db.collection('rooms');
    
    // Find room by code
    const room = await collection.findOne({ roomCode, isActive: true });
    
    if (!room) {
      return NextResponse.json(
        { error: 'Room not found' },
        { status: 404 }
      );
    }
    
    // Check password for private rooms
    if (room.type === 'private' && room.password !== password) {
      return NextResponse.json(
        { error: 'Incorrect password' },
        { status: 401 }
      );
    }
    
    return NextResponse.json({
      success: true,
      room
    });
    
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to join room' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}