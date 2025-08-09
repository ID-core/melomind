import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";
import { auth } from "@clerk/nextjs/server";

const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

export async function POST(request) {
  try {
    const { type, password, roomName, guestId } = await request.json();
    const { userId, sessionClaims } = auth(); // Get the creator's user ID (Clerk) and session claims

    // Debug log for both IDs and sessionClaims
    console.log(
      "[CreateRoom] Clerk userId:",
      userId,
      "| guestId:",
      guestId,
      "| sessionClaims:",
      sessionClaims
    );

    // Only use Clerk userId if the user is actually signed in (sessionClaims?.email_verified or similar)
    let useClerk = false;
    if (
      userId &&
      sessionClaims &&
      (sessionClaims.email_verified || sessionClaims.emailAddress)
    ) {
      useClerk = true;
    }

    const creatorId = useClerk ? userId : guestId;
    const adminId = useClerk ? userId : guestId;

    console.log("Creating room with:", {
      type,
      password: password ? "***" : null,
      roomName,
      creatorId,
      adminId,
      useClerk,
    });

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
      creatorId,
      adminId,
    };

    console.log("Inserting room data:", {
      ...roomData,
      password: roomData.password ? "***" : null,
    });

    const result = await collection.insertOne(roomData);

    console.log("Room created successfully with ID:", result.insertedId);

    return NextResponse.json({
      success: true,
      room: { ...roomData, _id: result.insertedId },
    });
  } catch (error) {
    console.error("Create room error:", error);
    return NextResponse.json(
      { error: `Failed to create room: ${error.message}` },
      { status: 500 }
    );
  } finally {
    try {
      await client.close();
    } catch (closeError) {
      console.error("Error closing MongoDB connection:", closeError);
    }
  }
}
