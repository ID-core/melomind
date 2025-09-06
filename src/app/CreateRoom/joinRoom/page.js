"use client";

import { useState,useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";

export default function JoinRoom() {
  const router = useRouter();
  const { user: clerkUser, isLoaded } = useUser();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [darkMode, setDarkMode] = useState(false);
  useEffect(() => {
    // Check initial theme state
    const isDark = document.documentElement.classList.contains("dark");
    setDarkMode(isDark);

    // Listen for theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (
          mutation.type === "attributes" &&
          mutation.attributeName === "class"
        ) {
          const isDark = document.documentElement.classList.contains("dark");
          setDarkMode(isDark);
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => observer.disconnect();
  }, []);

  const [formData, setFormData] = useState({
    roomCode: "",
    password: "",
  });

  const joinRoom = async () => {
    if (!isLoaded) {
      setError("User data is still loading. Please try again.");
      return;
    }

    if (!formData.roomCode.trim()) {
      setError("Please enter a room code");
      return;
    }

    let userId = null;
    let guestId = null;

    if (clerkUser) {
      userId = clerkUser.id;
    } else if (typeof window !== "undefined") {
      const guestData = sessionStorage.getItem("guestUser");
      if (guestData) guestId = JSON.parse(guestData).id;
    }

    setLoading(true);
    setError("");

    try {
      const requestBody = {
        roomCode: formData.roomCode.trim().toUpperCase(),
        password: formData.password || null,
        ...(userId ? { userId } : {}),
        ...(guestId ? { guestId } : {}),
      };

      const response = await fetch("/api/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        router.push(
          `/room/${data.room._id}?roomCode=${data.room.roomCode}&type=${data.room.type}`
        );
      } else {
        if (response.status === 404) setError("Room does not exist.");
        else if (response.status === 401) setError("Incorrect password.");
        else setError(data.error || "Failed to join room");
      }
    } catch (error) {
      setError("Network error occurred. Please try again.");
    }

    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") joinRoom();
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center transition-colors duration-500 ${
        darkMode
          ? "bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950"
          : "bg-gradient-to-br from-blue-100/70 via-purple-100/60 to-pink-100/70"
      }`}
    >
      <div
        className={`p-8 rounded-3xl shadow-2xl max-w-md w-full mx-4 backdrop-blur-xl border transition-colors duration-500 ${
          darkMode ? "bg-gray-900/60 border-gray-800" : "bg-white/40 border-white/30"
        }`}
      >
        <h1
          className={`text-3xl font-extrabold text-center mb-6 ${
            darkMode ? "text-white" : "text-gray-900"
          }`}
        >
          Join Room
        </h1>

        {error && (
          <div
            className={`px-4 py-3 rounded-2xl mb-6 shadow-md transition-colors duration-500 ${
              darkMode
                ? "bg-red-900/40 border-red-800 text-red-300"
                : "bg-red-100 border-red-300 text-red-800"
            }`}
          >
            <p>{error}</p>
          </div>
        )}

        <div className="space-y-6">
          {/* Room Code */}
          <div>
            <label
              className={`block text-sm font-medium mb-2 ${
                darkMode ? "text-gray-300" : "text-gray-700"
              }`}
            >
              Room Code
            </label>
            <input
              type="text"
              placeholder="Enter room code..."
              value={formData.roomCode}
              onChange={(e) =>
                setFormData({ ...formData, roomCode: e.target.value.toUpperCase() })
              }
              onKeyPress={handleKeyPress}
              className={`w-full p-4 rounded-2xl border shadow-inner backdrop-blur-sm transition ${
                darkMode
                  ? "bg-gray-800 border-gray-700 text-white"
                  : "bg-white/70 border-gray-300 text-gray-900"
              }`}
              disabled={loading}
              autoFocus
            />
          </div>

          {/* Password */}
          <div>
            <label
              className={`block text-sm font-medium mb-2 ${
                darkMode ? "text-gray-300" : "text-gray-700"
              }`}
            >
              Password (if private room)
            </label>
            <input
              type="password"
              placeholder="Enter password..."
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              onKeyPress={handleKeyPress}
              className={`w-full p-4 rounded-2xl border shadow-inner backdrop-blur-sm transition ${
                darkMode
                  ? "bg-gray-800 border-gray-700 text-white"
                  : "bg-white/70 border-gray-300 text-gray-900"
              }`}
              disabled={loading}
            />
          </div>

          {/* Buttons */}
          <button
            onClick={joinRoom}
            disabled={!formData.roomCode.trim() || loading}
            className={`w-full h-14 cursor-pointer rounded-2xl font-bold text-white shadow-lg transition-all ${
              darkMode
                ? "bg-blue-500 hover:bg-blue-600"
                : "bg-blue-600 hover:bg-blue-700"
            } disabled:opacity-40`}
          >
            {loading ? "Joining..." : "Join Room"}
          </button>
          <button
            onClick={() => router.back()}
            disabled={loading}
            className={`w-full h-14 cursor-pointer rounded-2xl font-semibold shadow-md transition-all disabled:opacity-40 ${
              darkMode
                ? "bg-gray-700 text-gray-200 hover:bg-gray-600"
                : "bg-gray-200 text-gray-800 hover:bg-gray-300"
            }`}
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
}
