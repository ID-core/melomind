import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';
import { auth } from '@clerk/nextjs/server';

export async function GET(request) {
  let client;
  try {
    // Get user ID from query parameters or Clerk auth
    const url = new URL(request.url);
    const frontendUserId = url.searchParams.get('userId');
    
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
    
    // If no user ID, return unauthorized
    if (!creatorId) {
      return NextResponse.json({ error: 'User not authenticated' }, { status: 401 });
    }
    
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      return NextResponse.json({ error: 'Database configuration error' }, { status: 500 });
    }
    
    client = new MongoClient(uri);
    await client.connect();
    const db = client.db('final');
    const streakCollection = db.collection('streaks');
    
    // Find or create streak data for user
    let streakData = await streakCollection.findOne({ userId: creatorId });
    
    if (!streakData) {
      // Create new streak data for user
      streakData = {
        userId: creatorId,
        streakCount: 0,
        lastActiveDate: null,
        activeDates: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await streakCollection.insertOne(streakData);
    }
    
    return NextResponse.json(streakData);
  } catch (error) {
    console.error('Error fetching streak data:', error);
    return NextResponse.json({ error: 'Failed to fetch streak data' }, { status: 500 });
  } finally {
    if (client) {
      await client.close();
    }
  }
}

export async function POST(request) {
  let client;
  try {
    const { date, userId: frontendUserId } = await request.json();
    
    console.log("🔍 Streak API POST request received:", { date, frontendUserId });
    
    // Get user ID from Clerk auth
    let userId = null;
    
    try {
      const authResult = auth();
      userId = authResult.userId;
      console.log("🔍 Auth result in streak API:", { userId: authResult.userId });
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
      console.log("🔍 Using frontendUserId:", frontendUserId);
    } else if (userId) {
      // Fallback to auth() result
      creatorId = userId;
      console.log("🔍 Using auth userId:", userId);
    }
    
    console.log("🔍 Final creatorId:", creatorId);
    
    // If no user ID, return unauthorized
    if (!creatorId) {
      console.log("🔍 No creatorId found, returning unauthorized");
      return NextResponse.json({ error: 'User not authenticated' }, { status: 401 });
    }
    
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      console.log("🔍 No MongoDB URI found");
      return NextResponse.json({ error: 'Database configuration error' }, { status: 500 });
    }
    
    client = new MongoClient(uri);
    await client.connect();
    const db = client.db('final');
    const streakCollection = db.collection('streaks');
    
    // Find existing streak data
    let streakData = await streakCollection.findOne({ userId: creatorId });
    console.log("🔍 Existing streak data:", streakData);
    
    if (!streakData) {
      // Create new streak data
      streakData = {
        userId: creatorId,
        streakCount: 0,
        lastActiveDate: null,
        activeDates: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      console.log("🔍 Created new streak data");
    }
    
    // Update streak data
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of day
    
    // Check if user already has activity for today
    const dateString = date || today.toLocaleDateString('en-CA', { timeZone: 'Asia/Calcutta' });
    const dateExists = streakData.activeDates.includes(dateString);
    
    console.log("🔍 Date string:", dateString);
    console.log("🔍 Date exists in activeDates:", dateExists);
    
    if (!dateExists) {
      // Add today to active dates
      streakData.activeDates.push(dateString);
      streakData.activeDates.sort(); // Sort dates chronologically
      
      console.log("🔍 Updated activeDates:", streakData.activeDates);
      
      // Update streak count based on consecutive days
      streakData.streakCount = calculateStreak(streakData.activeDates);
      streakData.lastActiveDate = dateString;
      streakData.updatedAt = new Date();
      
      console.log("🔍 Updated streak count:", streakData.streakCount);
      
      // Save updated streak data
      await streakCollection.updateOne(
        { userId: creatorId },
        { $set: streakData },
        { upsert: true }
      );
      console.log("🔍 Saved updated streak data");
    } else {
      console.log("🔍 Date already exists, skipping update");
    }
    
    console.log("🔍 Final streak data:", streakData);
    return NextResponse.json(streakData);
  } catch (error) {
    console.error('Error updating streak data:', error);
    return NextResponse.json({ error: 'Failed to update streak data' }, { status: 500 });
  } finally {
    if (client) {
      await client.close();
    }
  }
}

// Helper function to calculate streak count based on consecutive days
function calculateStreak(activeDates) {
  if (!activeDates || activeDates.length === 0) return 0;
  
  // Sort dates chronologically
  const sortedDates = [...activeDates].sort();
  
  // Start from the most recent date and count backwards
  let streakCount = 1;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Check if the most recent date is today or yesterday
  const lastDate = new Date(sortedDates[sortedDates.length - 1]);
  lastDate.setHours(0, 0, 0, 0);
  
  // If the last date is not today or yesterday, streak is broken
  const diffInDays = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
  if (diffInDays > 1) {
    return 0; // Streak is broken
  }
  
  // Count consecutive days backwards
  for (let i = sortedDates.length - 1; i > 0; i--) {
    const currentDate = new Date(sortedDates[i]);
    const previousDate = new Date(sortedDates[i - 1]);
    currentDate.setHours(0, 0, 0, 0);
    previousDate.setHours(0, 0, 0, 0);
    
    const diff = Math.floor((currentDate - previousDate) / (1000 * 60 * 60 * 24));
    if (diff === 1) {
      streakCount++;
    } else {
      break; // Streak is broken
    }
  }
  
  return streakCount;
}