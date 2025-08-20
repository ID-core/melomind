
import { NextResponse } from 'next/server';
import { MongoClient, ObjectId } from 'mongodb';

export async function GET(request, { params }) {
  let client;
  try {
    const { roomId } = await params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    const uri = process.env.MONGODB_URI;
    client = new MongoClient(uri);
    await client.connect();
    const db = client.db('final');
    const collection = db.collection('rooms');
    const room = await collection.findOne({ _id: new ObjectId(roomId) });
    
    console.log('🔍 Room document from database:', {
      roomId: room?._id,
      adminId: room?.adminId,
      creatorId: room?.creatorId,
      roomCode: room?.roomCode
    });
    
    if (!room) {
      return NextResponse.json({
        settings: { allowGuestNoteEditing: true, isViewOnlyMode: false },
        isAdmin: false,
        adminId: null
      }); // 200 OK for default settings
    }
    
    // Check if the current user is the admin
    // Ensure both IDs are strings for consistent comparison
    const userIdString = userId ? String(userId) : '';
    const adminIdString = room.adminId ? String(room.adminId) : '';
    const isAdmin = Boolean(userIdString && adminIdString && userIdString === adminIdString);
    
    console.log('🔍 Admin check:', {
      userId: userIdString,
      adminId: adminIdString,
      isAdmin: isAdmin,
      roomCreator: room.creatorId
    });
    
    console.log('🔍 Settings API Debug:', {
      userId,
      roomAdminId: room.adminId,
      isAdmin,
      roomId: room._id,
      userIdType: typeof userId,
      adminIdType: typeof room.adminId,
      userIdString,
      adminIdString,
      comparison: userIdString === adminIdString
    });
    

    
    return NextResponse.json({
      settings: room.settings || { allowGuestNoteEditing: true, isViewOnlyMode: false },
      isAdmin: isAdmin,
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