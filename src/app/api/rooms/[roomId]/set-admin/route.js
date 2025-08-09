import { NextResponse } from 'next/server';
import { MongoClient, ObjectId } from 'mongodb';

export async function POST(request, { params }) {
  let client;
  try {
    const { roomId } = params;
    const { userId } = await request.json();
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }
    
    const uri = process.env.MONGODB_URI;
    client = new MongoClient(uri);
    await client.connect();
    const db = client.db('final');
    const collection = db.collection('rooms');
    
    // Update the room to set the admin
    const result = await collection.updateOne(
      { _id: new ObjectId(roomId) },
      { $set: { adminId: userId } }
    );
    
    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }
    

    
    return NextResponse.json({
      success: true,
      message: 'Admin set successfully',
      adminId: userId
    });
  } catch (error) {
    console.error('Set admin error:', error);
    return NextResponse.json(
      { error: `Failed to set admin: ${error.message}` },
      { status: 500 }
    );
  } finally {
    if (client) {
      await client.close();
    }
  }
}
