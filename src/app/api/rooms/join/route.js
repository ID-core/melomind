import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';
import { auth } from '@clerk/nextjs/server';


export async function POST(request) {
  let client;
  try {
    const { roomCode, password, guestId, userId: frontendUserId } = await request.json();
    
    console.log("🔍 Join room request received:", {
      roomCode,
      password: password ? "****" : null,
      guestId,
      frontendUserId
    });
    
    // Get user ID from Clerk auth
    let userId = null;
    try {
      const authResult = auth();
      userId = authResult.userId;
    } catch (authError) {
      console.log("Auth error:", authError.message);
      // User not authenticated through Clerk
    }
    
    // Use userId from frontend if provided (for authenticated users)
    // Otherwise fallback to auth() result
    let creatorId = null;
    if (frontendUserId) {
      // Use userId from frontend (authenticated user)
      creatorId = frontendUserId;
    } else if (userId) {
      // Fallback to auth() result
      creatorId = userId;
    }
    
    console.log("🔍 User identification for join:", {
      frontendUserId,
      userId,
      creatorId,
      guestId
    });
    
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      return NextResponse.json({ error: 'Database configuration error' }, { status: 500 });
    }
    
    client = new MongoClient(uri);
    await client.connect();
    const db = client.db('final'); // Changed from 'chatapp' to 'final' to match your MongoDB URI
    const collection = db.collection('rooms');
    
    // Find room by code
    let room = await collection.findOne({ roomCode, isActive: true });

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

    // Ensure adminId is set (treat 'null' string as missing)
    const isNullOrMissing = (val) => val === undefined || val === null || val === 'null';
    let updated = false;
    if (isNullOrMissing(room.adminId)) {
      let adminIdString = null;
      if (!isNullOrMissing(room.creatorId)) {
        adminIdString = String(room.creatorId);
      } else if (room.participants && room.participants.length > 0) {
        adminIdString = String(room.participants[0].id || room.participants[0]);
      } else if (creatorId) {
        adminIdString = String(creatorId);
      } else if (guestId) {
        adminIdString = String(guestId);
      }
      if (adminIdString && adminIdString !== 'null') {
        await collection.updateOne(
          { _id: room._id },
          { $set: { adminId: adminIdString } }
        );
        updated = true;
        console.log('[AdminId Patch] Set adminId for room', room._id, 'to', adminIdString);
      } else {
        console.log('[AdminId Patch] Could not set adminId for room', room._id, 'no valid creatorId, participants, or joining user');
      }
    }
    // Also fix creatorId if it's 'null' string
    if (isNullOrMissing(room.creatorId)) {
      let creatorIdString = null;
      if (creatorId) {
        creatorIdString = String(creatorId);
      } else if (guestId) {
        creatorIdString = String(guestId);
      }
      if (creatorIdString && creatorIdString !== 'null') {
        await collection.updateOne(
          { _id: room._id },
          { $set: { creatorId: creatorIdString } }
        );
        updated = true;
        console.log('[AdminId Patch] Set creatorId for room', room._id, 'to', creatorIdString);
      }
    }
    // Re-fetch the room if any update was made
    if (updated) {
      room = await collection.findOne({ _id: room._id });
    }
    
    // Update streak for authenticated users
    if (creatorId && !guestId) {
      try {
        console.log("🔍 Attempting to update streak for user:", creatorId);
        // Call the streak API to update user's streak
        const streakResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/streak`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            date: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Calcutta' }),
            userId: creatorId
          }),
        });
        
        console.log("🔍 Streak API response status:", streakResponse.status);
        if (!streakResponse.ok) {
          const errorText = await streakResponse.text();
          console.error("Failed to update streak:", errorText);
        } else {
          console.log("🔍 Streak updated successfully for user:", creatorId);
        }
      } catch (streakError) {
        console.error("Error updating streak:", streakError);
      }
    } else {
      console.log("🔍 Skipping streak update - creatorId:", creatorId, "guestId:", guestId);
    }
    
    return NextResponse.json({
      success: true,
      room
    });
    
  } catch (error) {
    console.error("Error in join room route:", error);
    return NextResponse.json(
      { error: 'Failed to join room' },
      { status: 500 }
    );
  } finally {
    if (client) {
      await client.close();
    }
  }
}