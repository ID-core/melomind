"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";

export default function CreateRoomInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user: clerkUser, isLoaded } = useUser();
  const [roomData, setRoomData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const action = searchParams.get("action");
  const roomType = searchParams.get("type");
  const password = searchParams.get("password");

  const [formData, setFormData] = useState({
    roomCode: "",
    password: "",
    roomName: "",
  });

  useEffect(() => {
    if (action === "create" && isLoaded) {
      createRoom();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action, roomType, password, isLoaded]);

  const createRoom = async () => {
    setLoading(true);
    setError("");

    try {
      console.log("🔍 Creating room with user state:", {
        clerkUser: !!clerkUser,
        isLoaded,
        hasGuestSession:
          typeof window !== "undefined" &&
          !!sessionStorage.getItem("guestUser"),
      });

      // Get user info - either Clerk user ID or guest ID
      let userId = null;
      let guestId = null;

      // If Clerk user is authenticated, use that
      if (clerkUser && isLoaded) {
        userId = clerkUser.id;
        console.log("🔍 Using Clerk user ID:", userId);
      } else {
        // If not authenticated, check for existing guest session
        if (typeof window !== "undefined") {
          try {
            const guestData = sessionStorage.getItem("guestUser");
            if (guestData) {
              const guest = JSON.parse(guestData);
              guestId = guest.id;
              console.log("🔍 Using guest ID:", guestId);
            } else {
              console.log("🔍 No guest session found");
            }
          } catch (e) {
            console.log("🔍 Error parsing guest session:", e.message);
          }
        }
      }

      const requestBody = {
        type: roomType,
        password: password || null,
        roomName: `${roomType} Room`,
        ...(userId ? { userId } : {}),
        ...(guestId ? { guestId } : {}),
      };

      console.log("🔍 Room creation request body:", requestBody);

      const response = await fetch("/api/rooms/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setRoomData(data.room);
      } else {
        setError(data.error || "Failed to create room");
      }
    } catch (error) {
      console.error("🔍 Room creation error:", error);
      setError(`Network error: ${error.message}`);
    }
    setLoading(false);
  };

  const joinRoom = async () => {
    if (!formData.roomCode.trim()) {
      setError("Please enter a room code");
      return;
    }

    setLoading(true);
    setError("");

    try {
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
        setLoading(false);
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

      const requestBody = {
        roomCode: formData.roomCode.trim().toUpperCase(),
        password: formData.password || null,
        ...(userId ? { userId } : {}),
        ...(guestId ? { guestId } : {}),
      };
      
      console.log("🔍 Join room request body:", requestBody);
      
      const response = await fetch("/api/rooms/join", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Redirect to unified room page with room data
        router.push(
          `/room/${data.room._id}?roomCode=${data.room.roomCode}&type=${data.room.type}`
        );
      } else {
        // Handle specific error cases
        if (response.status === 404) {
          setError("Room does not exist. Please check the room code.");
        } else if (response.status === 401) {
          setError("Incorrect password. Please try again.");
        } else {
          setError(data.error || "Failed to join room");
        }
      }
    } catch (error) {
      console.error(" Join room error:", error);
      setError("Network error occurred. Please try again.");
    }
    setLoading(false);
  };

  const enterRoom = () => {
    if (roomData) {
      router.push(
        `/room/${roomData._id}?roomCode=${roomData.roomCode}&type=${roomData.type}`
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-xl text-gray-800 dark:text-gray-200">Creating room...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg max-w-md w-full">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400">
            <h3 className="font-bold">Error:</h3>
            <p>{error}</p>
          </div>
        )}

        {action === "create" && roomData ? (
          <>
            <h1 className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-gray-200">
              {roomData.type === "private" ? "Private" : "Public"} Room Created
            </h1>
            <div className="space-y-4">
              <p className="text-gray-600 dark:text-gray-300">
                Your room has been created successfully!
              </p>
              <div className="bg-gray-50 p-4 rounded-lg space-y-2 dark:bg-gray-700">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Room Code:</p>
                  <p className="font-mono text-lg text-gray-800 dark:text-gray-200">{roomData.roomCode}</p>
                </div>
                {roomData.type === "private" && (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Password:</p>
                    <p className="font-mono text-lg text-gray-800 dark:text-gray-200">{roomData.password}</p>
                  </div>
                )}
              </div>
              <button
                onClick={enterRoom}
                className="w-full bg-green-500 text-white py-3 rounded-lg font-medium hover:bg-green-600 transition-colors"
              >
                Enter Room
              </button>
            </div>
          </>
        ) : action === "join" ? (
          <>
            <h1 className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-gray-200">Join Room</h1>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-300">
                  Room Code
                </label>
                <input
                  type="text"
                  placeholder="Enter room code..."
                  value={formData.roomCode}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      roomCode: e.target.value.toUpperCase(),
                    })
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-300">
                  Password (if private room)
                </label>
                <input
                  type="password"
                  placeholder="Enter password if required..."
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>
              <button
                onClick={joinRoom}
                disabled={!formData.roomCode.trim()}
                className="w-full bg-blue-500 text-white py-3 rounded-lg font-medium hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors dark:disabled:bg-gray-700"
              >
                Join Room
              </button>
              <button
                onClick={() => router.push("/")}
                className="w-full bg-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-400 transition-colors dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                Back to Home
              </button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-200">Error</h1>
            <p className="text-gray-600 mb-4 dark:text-gray-300">{error || "Invalid request"}</p>
            <button
              onClick={() => router.push("/")}
              className="bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Go Home
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
