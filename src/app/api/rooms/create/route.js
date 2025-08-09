import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";
import { auth } from "@clerk/nextjs/server";

export async function POST(request) {
  let client;
  try {
    const { type, password, roomName, guestId, userId: frontendUserId } = await request.json();

    console.log("🔍 Room creation request:", {
      type,
      password,
      roomName,
      guestId,
      frontendUserId,
    });

    let userId = null;
    try {
      const authResult = auth();
      userId = authResult.userId;
      console.log("🔍 Auth result:", { userId: authResult.userId });
    } catch (authError) {
      console.log("🔍 Auth error:", authError.message);
      // User not authenticated, continue with guest user
    }

    // Use userId from frontend if provided (for authenticated users)
    // Otherwise fallback to auth() result or guestId
    let useClerk = false;
    let creatorId = null;

    if (frontendUserId) {
      // Use userId from frontend (authenticated user)
      creatorId = frontendUserId;
      useClerk = true;
      console.log("🔍 Using frontendUserId:", frontendUserId);
    } else if (userId) {
      // Fallback to auth() result
      creatorId = userId;
      useClerk = true;
      console.log("🔍 Using auth userId:", userId);
    } else if (guestId) {
      // Use guestId for guest users
      creatorId = guestId;
      console.log("🔍 Using guestId:", guestId);
    }

    const adminId = creatorId; // Admin is always the creator

    // Ensure both creatorId and adminId are always strings for consistent comparison
    const creatorIdString = String(creatorId);
    const adminIdString = String(adminId);

    console.log("🔍 Room creation debug:", {
      useClerk,
      userId,
      guestId,
      frontendUserId,
      creatorId,
      adminId,
    });

    const uri = process.env.MONGODB_URI;
    if (!uri) {
      console.error("🔍 MongoDB URI not found in environment variables");
      return NextResponse.json(
        { error: "Database configuration error" },
        { status: 500 }
      );
    }

    client = new MongoClient(uri);
    await client.connect();
    const db = client.db("final");
    const collection = db.collection("rooms");

    // Generate room code
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const roomData = {
      roomCode,
      type,
      password: type === "private" ? password : null,
      roomName: roomName || `${type} Room`,
      createdAt: new Date(),
      participants: [],
      isActive: true,
      creatorId: creatorIdString, // Always a string (userId or guestId)
      adminId: adminIdString, // Store as string for consistent comparison
    };

    console.log("🔍 Room data to be inserted:", roomData);

    const result = await collection.insertOne(roomData);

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
      room: { ...roomData, _id: result.insertedId },
    });
  } catch (error) {
    console.error("🔍 Create room error:", error);
    return NextResponse.json(
      { error: `Failed to create room: ${error.message}` },
      { status: 500 }
    );
  } finally {
    if (client) {
      try {
        await client.close();
      } catch (closeError) {
        console.error("🔍 Error closing MongoDB connection:", closeError);
      }
    }
  }
}
