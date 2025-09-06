"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";

export default function CreateRoomInner() {
  // Always set initial state to false to avoid hydration mismatch
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Only runs on client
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


  const searchParams = useSearchParams();
  const router = useRouter();
  const { user: clerkUser, isLoaded } = useUser();
  const [roomData, setRoomData] = useState(null);
  // If loading=1 in query, show loader immediately
  const [loading, setLoading] = useState(() => searchParams.get("loading") === "1");
  const [enteringRoom, setEnteringRoom] = useState(false);
  const [error, setError] = useState("");

  const action = searchParams.get("action");
  const roomType = searchParams.get("type");
  const password = searchParams.get("password");

  // Helper: are we waiting for user or params?
  const waitingForParams = (action === "create" && (!roomType || (typeof isLoaded !== "undefined" && !isLoaded)));

  const [formData, setFormData] = useState({
    roomCode: "",
    password: "",
    roomName: "",
  });

  // Force dark mode ON (you can set this to false if you want light)
  // const darkMode = true;

  useEffect(() => {
    if (action === "create" && isLoaded) {
      createRoom();
    }
    // Remove loading param from url after mount for cleaner url
    if (searchParams.get("loading") === "1") {
      const params = new URLSearchParams(window.location.search);
      params.delete("loading");
      const newUrl = `${window.location.pathname}?${params.toString()}`.replace(/\?$/, "");
      window.history.replaceState({}, '', newUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action, roomType, password, isLoaded]);

  const createRoom = async () => {
    setLoading(true);
    setError("");

    try {
      let userId = null;
      let guestId = null;

      if (clerkUser && isLoaded) {
        userId = clerkUser.id;
      } else if (typeof window !== "undefined") {
        const guestData = sessionStorage.getItem("guestUser");
        if (guestData) guestId = JSON.parse(guestData).id;
      }

      const requestBody = {
        type: roomType,
        password: password || null,
        roomName: `${roomType} Room`,
        ...(userId ? { userId } : {}),
        ...(guestId ? { guestId } : {}),
      };

      const response = await fetch("/api/rooms/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();
      if (data.success) {
        setRoomData(data.room);
      } else {
        setError(data.error || "Failed to create room");
      }
    } catch (error) {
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
      let userId = null;
      let guestId = null;

      if (clerkUser) {
        userId = clerkUser.id;
      } else if (typeof window !== "undefined") {
        const guestData = sessionStorage.getItem("guestUser");
        if (guestData) guestId = JSON.parse(guestData).id;
      }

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
    } catch {
      setError("Network error occurred. Please try again.");
    }
    setLoading(false);
  };

  const enterRoom = () => {
    if (roomData) {
      setEnteringRoom(true);
      setTimeout(() => {
        router.push(
          `/room/${roomData._id}?roomCode=${roomData.roomCode}&type=${roomData.type}`
        );
      }, 700); // 700ms delay to show 'Entering...'
    }
  };

  // Dark mode classes applied directly
  const bgGradient = darkMode
    ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"
    : "bg-gradient-to-br from-blue-100/70 via-purple-100/60 to-pink-100/70";

  const cardStyle = darkMode
    ? "backdrop-blur-xl bg-black/30 border border-white/10"
    : "backdrop-blur-xl bg-white/30 border border-white/30";

  const textMain = darkMode ? "text-white" : "text-gray-900";
  const textSub = darkMode ? "text-gray-300" : "text-gray-700";

  // Only show loader if creating and waiting for params/user or loading
  if ((action === "create" && (loading || waitingForParams))) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${bgGradient}`}
      >
        <div className={`${cardStyle} p-8 rounded-3xl shadow-2xl`}>
          <div className={`text-xl ${textMain} flex items-center gap-3`}>
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent"></div>
            Creating room...
          </div>
        </div>
      </div>
    );
  }

  // Only show error/home if not in the middle of a valid create/join action
  if (action === "create" && (loading || waitingForParams)) {
    // Loader already handled above, but guard for safety
    return null;
  }

  return (
    <div
      className={`min-h-screen flex items-center justify-center ${bgGradient}`}
    >
      <div
        className={`${cardStyle} p-8 rounded-3xl shadow-2xl max-w-md w-full mx-4`}
      >
        {/* Error */}
        {error && (
          <div
            className={`backdrop-blur-sm px-4 py-3 rounded-2xl mb-6 shadow-lg ${
              darkMode
                ? "bg-red-900/30 border border-red-800/50 text-red-400"
                : "bg-red-100/80 border border-red-200/50 text-red-700"
            }`}
          >
            <h3 className="font-bold">Error:</h3>
            <p>{error}</p>
          </div>
        )}

        {/* Create */}
        {action === "create" && roomData ? (
          <>
            <h1
              className={`text-3xl font-extrabold text-center mb-6 ${textMain}`}
            >
              {roomData.type === "private" ? " Private" : " Public"} Room
              Created
            </h1>
            <div className="space-y-6">
              <p className={`${textSub} text-center`}>
                Your room has been created successfully!
              </p>
              <div
                className={`backdrop-blur-sm p-6 rounded-2xl space-y-4 border shadow-inner ${
                  darkMode
                    ? "bg-gray-800/30 border-white/10"
                    : "bg-white/40 border-white/20"
                }`}
              >
                <div>
                  <p className={`text-sm ${textSub} font-medium`}>Room Code:</p>
                  <p className={`font-mono text-2xl font-bold ${textMain}`}>
                    {roomData.roomCode}
                  </p>
                </div>
                {roomData.type === "private" && (
                  <div>
                    <p className={`text-sm ${textSub} font-medium`}>
                      Password:
                    </p>
                    <p className="font-mono text-xl font-bold text-green-600 dark:text-green-400">
                      {roomData.password}
                    </p>
                  </div>
                )}
              </div>
              <button
                onClick={enterRoom}
                className="relative w-full cursor-pointer h-14 text-xl rounded-2xl bg-green-600 text-white overflow-hidden group z-10 hover:text-white duration-1000"
              >
                <span className="absolute bg-green-700 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-400 duration-700 origin-center transform transition-all"></span>
                <span className="absolute bg-green-800 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-600 duration-500 origin-center transform transition-all"></span>
                {enteringRoom ? "Entering..." : "Enter Room"}
              </button>
            </div>
          </>
        ) : action === "join" ? (
          <>
            <h1
              className={`text-3xl font-extrabold text-center mb-6 ${textMain}`}
            >
              Join Room
            </h1>
            <div className="space-y-6">
              <div>
                <label className={`block text-sm font-medium mb-2 ${textSub}`}>
                  Room Code
                </label>
                <input
                  type="text"
                  value={formData.roomCode}
                  placeholder="Enter room code..."
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      roomCode: e.target.value.toUpperCase(),
                    })
                  }
                  className={`w-full p-4 backdrop-blur-sm rounded-2xl border shadow-inner transition ${
                    darkMode
                      ? "bg-black/30 border-white/20 text-white"
                      : "bg-white/60 border-white/30 text-gray-900"
                  }`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${textSub}`}>
                  Password (if private room)
                </label>
                <input
                  type="password"
                  placeholder="Enter password..."
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className={`w-full p-4 backdrop-blur-sm rounded-2xl border shadow-inner transition ${
                    darkMode
                      ? "bg-black/30 border-white/20 text-white"
                      : "bg-white/60 border-white/30 text-gray-900"
                  }`}
                />
              </div>
              <button
                onClick={joinRoom}
                disabled={!formData.roomCode.trim()}
                className="relative w-full cursor-pointer h-14 text-xl rounded-2xl bg-blue-600 text-white overflow-hidden group z-10 hover:text-white duration-1000"
              >
                <span className="absolute bg-blue-700 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-400 duration-700 origin-center transform transition-all"></span>
                <span className="absolute bg-blue-800 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-600 duration-500 origin-center transform transition-all"></span>
                Join Room
              </button>
              <button
                onClick={() => router.push("/")}
                className="relative cursor-pointer w-full h-14 text-xl rounded-2xl bg-gray-600 text-white overflow-hidden group z-10 hover:text-white duration-1000"
              >
                <span className="absolute bg-gray-700 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-400 duration-700 origin-center transform transition-all"></span>
                <span className="absolute bg-gray-800 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-600 duration-500 origin-center transform transition-all"></span>
                Back to Home
              </button>
            </div>
          </>
        ) : (
          <div className="text-center space-y-6">
            <h1 className={`text-3xl font-extrabold ${textMain}`}>Error</h1>
            <p className={textSub}>{error || "Invalid request"}</p>
            <button
              onClick={() => router.push("/")}
              className="relative cursor-pointer w-full h-14 text-xl rounded-2xl bg-gray-600 text-white overflow-hidden group z-10 hover:text-white duration-1000"
            >
              <span className="absolute bg-gray-700 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-400 duration-700 origin-center transform transition-all"></span>
              <span className="absolute bg-gray-800 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-600 duration-500 origin-center transform transition-all"></span>
              Go Home
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
