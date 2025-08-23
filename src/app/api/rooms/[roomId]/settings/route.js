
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
    let room = await collection.findOne({ _id: new ObjectId(roomId) });

    // Fix 'null' string or missing adminId/creatorId
    const isNullOrMissing = (val) => val === undefined || val === null || val === 'null';
    let updated = false;
    if (room) {
      let adminIdString = null;
      let creatorIdString = null;
      if (isNullOrMissing(room.adminId)) {
        if (!isNullOrMissing(room.creatorId)) {
          adminIdString = String(room.creatorId);
        } else if (room.participants && room.participants.length > 0) {
          adminIdString = String(room.participants[0].id || room.participants[0]);
        } else if (userId) {
          adminIdString = String(userId);
        }
        if (adminIdString && adminIdString !== 'null') {
          await collection.updateOne(
            { _id: room._id },
            { $set: { adminId: adminIdString } }
          );
          updated = true;
          console.log('[AdminId Patch][settings] Set adminId for room', room._id, 'to', adminIdString);
        }
      }
      if (isNullOrMissing(room.creatorId)) {
        if (room.adminId && room.adminId !== 'null') {
          creatorIdString = String(room.adminId);
        } else if (userId) {
          creatorIdString = String(userId);
        }
        if (creatorIdString && creatorIdString !== 'null') {
          await collection.updateOne(
            { _id: room._id },
            { $set: { creatorId: creatorIdString } }
          );
          updated = true;
          console.log('[AdminId Patch][settings] Set creatorId for room', room._id, 'to', creatorIdString);
        }
      }
      if (updated) {
        room = await collection.findOne({ _id: room._id });
      }
    }
    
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
    

    
    // Fallback: If adminId is null, use creatorId
    const effectiveAdminId = room.adminId || room.creatorId || null;
    return NextResponse.json({
      settings: room.settings || { allowGuestNoteEditing: true, isViewOnlyMode: false },
      isAdmin: Boolean(userIdString && effectiveAdminId && userIdString === String(effectiveAdminId)),
      adminId: effectiveAdminId,
      roomCode: room.roomCode,
      password: room.password,
      type: room.type
    });
      console.log('[Admin Badge Backend Debug] Room:', room);
      console.log('[Admin Badge Backend Debug] adminId:', room?.adminId, 'creatorId:', room?.creatorId);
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