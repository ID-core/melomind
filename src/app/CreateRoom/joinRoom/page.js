"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';

export default function JoinRoom() {
  const router = useRouter();
  const { user: clerkUser, isLoaded } = useUser();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    roomCode: '',
    password: '',
  });

  const joinRoom = async () => {
    console.log("🔍 Join room function called with user state:", {
      clerkUser: !!clerkUser,
      isLoaded,
      hasGuestSession:
        typeof window !== "undefined" &&
        !!sessionStorage.getItem("guestUser"),
    });
    
    // Wait for user data to be loaded if it's not already
    if (!isLoaded) {
      setError("User data is still loading. Please try again.");
      return;
    }
    
    if (!formData.roomCode.trim()) {
      setError('Please enter a room code');
      return;
    }

    // Get user info - either Clerk user ID or guest ID
    let userId = null;
    let guestId = null;

    // If Clerk user is authenticated, use that
    if (clerkUser) {
      userId = clerkUser.id;
      console.log("🔍 Using Clerk user ID for join:", userId);
    } else {
      // If not authenticated, check for existing guest session
      if (typeof window !== "undefined") {
        try {
          const guestData = sessionStorage.getItem("guestUser");
          if (guestData) {
            const guest = JSON.parse(guestData);
            guestId = guest.id;
            console.log("🔍 Using guest ID for join:", guestId);
          } else {
            console.log("🔍 No guest session found for join");
          }
        } catch (e) {
          console.log("Error parsing guest session:", e.message);
        }
      }
    }
    
    console.log("🔍 User IDs for join request:", { userId, guestId });

    setLoading(true);
    setError('');
    
    try {
      const requestBody = {
        roomCode: formData.roomCode.trim().toUpperCase(),
        password: formData.password || null,
        ...(userId ? { userId } : {}),
        ...(guestId ? { guestId } : {}),
      };
      
      console.log("🔍 Join room request body:", requestBody);
      
      const response = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        // Redirect to unified room page with room data
        router.push(`/room/${data.room._id}?roomCode=${data.room.roomCode}&type=${data.room.type}`);
      } else {
        // Handle specific error cases
        if (response.status === 404) {
          setError('Room does not exist. Please check the room code.');
        } else if (response.status === 401) {
          setError('Incorrect password. Please try again.');
        } else {
          setError(data.error || 'Failed to join room');
        }
      }
    } catch (error) {
      console.error('Join room error:', error);
      setError('Network error occurred. Please try again.');
    }
    
    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      joinRoom();
    }
  };

return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full dark:bg-gray-800">
            <h1 className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-gray-200">Join Room</h1>
            
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400">
                    <p>{error}</p>
                </div>
            )}

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-300">
                        Room Code
                    </label>
                    <input
                        type="text"
                        placeholder="Enter room code..."
                        value={formData.roomCode}
                        onChange={(e) => setFormData({...formData, roomCode: e.target.value.toUpperCase()})}
                        onKeyPress={handleKeyPress}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        disabled={loading}
                    />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-300">
                        Password
                    </label>
                    <input
                        type="password"
                        placeholder="Enter password..."
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        onKeyPress={handleKeyPress}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        disabled={loading}
                    />
                </div>
                
                <button
                    onClick={joinRoom}
                    disabled={!formData.roomCode.trim() || loading}
                    className="w-full bg-blue-500 text-white py-3 rounded-lg font-medium hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors dark:disabled:bg-gray-700"
                >
                    {loading ? 'Joining...' : 'Join Room'}
                </button>
                
                <button
                    onClick={() => router.back()}
                    disabled={loading}
                    className="w-full bg-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-400 disabled:opacity-50 transition-colors dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                >
                    Back
                </button>
            </div>
        </div>
    </div>
);
}