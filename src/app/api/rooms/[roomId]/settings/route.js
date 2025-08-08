
import { NextResponse } from 'next/server';
import { MongoClient, ObjectId } from 'mongodb';

export async function GET(request, { params }) {
  let client;
  try {
    const { roomId } = params;
    const uri = process.env.MONGODB_URI;
    client = new MongoClient(uri);
    await client.connect();
    const db = client.db('final');
    const collection = db.collection('rooms');
    const room = await collection.findOne({ _id: new ObjectId(roomId) });
    if (!room) {
      return NextResponse.json({
        settings: { allowGuestNoteEditing: true, isViewOnlyMode: false },
        isAdmin: false,
        adminId: null
      }, { status: 404 });
    }
    return NextResponse.json({
      settings: room.settings || { allowGuestNoteEditing: true, isViewOnlyMode: false },
      isAdmin: false,
      adminId: room.adminId,
      roomCode: room.roomCode,
      password: room.password,
      type: room.type
    });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({
      settings: { allowGuestNoteEditing: true, isViewOnlyMode: false },
      isAdmin: false,
      adminId: null
    }, { status: 500 });
  } finally {
    if (client) {
      await client.close();
    }
  }
}