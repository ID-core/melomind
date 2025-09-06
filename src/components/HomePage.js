"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar.js";

// Dynamically import ChatApp for faster initial load
const ChatApp = dynamic(() => import("@/components/ChatApp.js"), { ssr: false });


export default function HomePage() {
  const [showChat, setShowChat] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(""); // 'join' or 'create'
  const [roomType, setRoomType] = useState("public"); // 'public' or 'private'
  const [roomPassword, setRoomPassword] = useState("");
  // Remove loading state, loader will be handled in CreateRoomInner
  const router = useRouter();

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

    observer.observe(document.documentElement, {
      attributes: true,
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  // Memoized handlers to avoid unnecessary re-renders
  const handleClickTryit = useCallback(() => {
    setShowModal(true);
  }, []);

  const handleJoinRoom = useCallback(() => {
    setShowModal(false);
    // Use Link for prefetching if possible, fallback to router.push
    router.push("/CreateRoom/joinRoom");
  }, [router]);

  const handleCreateRoom = useCallback(() => {
    setModalType("create");
  }, []);

  const createRoom = useCallback(() => {
    if (roomType === "private" && !roomPassword.trim()) {
      alert("Please enter a password for private room");
      return;
    }
    setShowModal(false);
    const params = new URLSearchParams({
      action: "create",
      type: roomType,
    });
    if (roomType === "private" && roomPassword) {
      params.append("password", roomPassword);
    }
    router.push(`/CreateRoom?${params.toString()}`);
  }, [roomType, roomPassword, router]);

  const resetModal = useCallback(() => {
    setModalType("");
    setRoomType("public");
    setRoomPassword("");
  }, []);

  const closeModal = useCallback(() => {
    setShowModal(false);
    resetModal();
  }, [resetModal]);




  if (showChat) {
    return <ChatApp onBack={() => setShowChat(false)} />;
  }

  return (
    <>
      <Navbar />
      <div className="relative min-h-screen overflow-hidden">
        {/* Background Video */}
        <video
          src="https://cdn.pixabay.com/video/2025/04/09/270983_large.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="absolute top-0 left-0 w-full h-full object-cover -z-20"
        />

        {/* Dark Overlay for Better Text Readability */}
        <div className="absolute top-0 left-0 w-full h-full bg-black/30 -z-10"></div>

        {/* Main Content Container - Centered with Glassomorphism */}
        <div className="relative z-10 min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-8">
          <div className="w-full max-w-2xl lg:max-w-3xl mx-auto text-center">
            {/* Glassomorphism Card - Reduced width */}
            <div
              className={`backdrop-blur-sm bg-transparent border border-white/20 rounded-3xl shadow-2xl py-2 sm:py-5 md:py-8 lg:py-10 px-2 sm:px-5 md:px-6 lg:px-8 transition-all duration-300  ${
                darkMode
                  ? "hover:bg-black/13 hover:shadow-lg"
                  : "hover:bg-white/10 hover:shadow-lg"
              }`}
            >
              {/* Main Heading */}
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 sm:mb-6 lg:mb-8 leading-tight">
                <span
                  className={` bg-clip-text text-transparent ${
                    darkMode
                      ? "bg-gradient-to-r from-green-600 via-yellow-600 to-red-600"
                      : "bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400"
                  }`}
                >
                  Meet, Chat, and Study
                </span>
                <br />
                <span className="text-white">Together with Friends</span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-white/90 mb-6 sm:mb-8 lg:mb-12 max-w-xl mx-auto leading-relaxed">
                Join our community and enhance your learning experience with
                collaborative study sessions!
              </p>

              {/* Light Mode Button */}
              {!darkMode && (
                <button
                  onClick={handleClickTryit}
                  className="group cursor-pointer relative inline-flex items-center justify-center px-6 sm:px-8 md:px-10 lg:px-12 py-3 sm:py-4 lg:py-5 text-sm sm:text-base md:text-lg lg:text-xl font-bold text-black bg-[#f5f5dc] backdrop-blur-sm rounded-full border border-black/20 shadow-xl transition-all duration-300 hover:bg-[#eaeacb] hover:shadow-2xl hover:scale-105 active:scale-95"
                >
                  {/* Glow Circles */}
                  <div className="absolute flex w-44">
                    <div className="w-full h-8 bg-black/40 blur-3xl animate-pulse" />
                    <div className="w-full h-8 bg-black/40 blur-3xl animate-pulse delay-200" />
                  </div>

                  {/* Star Field */}
                  <div className="absolute inset-0 -z-10 overflow-hidden rounded-full backdrop-blur-lg">
                    <div className="absolute w-[200rem] h-[200rem] animate-[spin_90s_linear_infinite] bg-[radial-gradient(black_1px,transparent_1%)] bg-[length:50px_50px] opacity-70" />
                    <div className="absolute w-[200rem] h-[200rem] animate-[moveStars_60s_linear_infinite] bg-[radial-gradient(black_1px,transparent_1%)] bg-[length:50px_50px] opacity-40" />
                  </div>

                  <span className="relative z-10">Try it Now!</span>

                  <div className="absolute inset-0 rounded-full bg-gradient-to-r from-black/10 to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  <style>{`
      @keyframes moveStars {
        from { transform: translateY(0); }
        to { transform: translateY(-135rem); }
      }
    `}</style>
                </button>
              )}

              {/* Dark Mode Button */}
              {darkMode && (
                <button
                  onClick={handleClickTryit}
                  className="group cursor-pointer relative inline-flex items-center justify-center px-6 sm:px-8 md:px-10 lg:px-12 py-3 sm:py-4 lg:py-5 text-sm sm:text-base md:text-lg lg:text-xl font-bold text-gray-200 bg-gray-800/90 backdrop-blur-sm rounded-full border border-gray-700 shadow-xl transition-all duration-300 hover:bg-gray-700 hover:shadow-2xl hover:scale-105 active:scale-95"
                >
                  {/* Glow Circles */}
                  <div className="absolute flex w-44">
                    <div className="w-full h-8 bg-green-400/40 blur-3xl animate-pulse" />
                    <div className="w-full h-8 bg-red-400/40 blur-3xl animate-pulse delay-200" />
                  </div>

                  {/* Star Field */}
                  <div className="absolute inset-0 -z-10 overflow-hidden rounded-full backdrop-blur-lg">
                    <div className="absolute w-[200rem] h-[200rem] animate-[spin_90s_linear_infinite] bg-[radial-gradient(rgb(180,220,255)_1px,transparent_1%)] bg-[length:50px_50px] opacity-60" />
                    <div className="absolute w-[200rem] h-[200rem] animate-[moveStars_60s_linear_infinite] bg-[radial-gradient(rgb(120,180,255)_1px,transparent_1%)] bg-[length:50px_50px] opacity-30" />
                  </div>

                  <span className="relative z-10">Try it Now!</span>

                  <style>{`
      @keyframes moveStars {
        from { transform: translateY(0); }
        to { transform: translateY(-135rem); }
      }
    `}</style>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Responsive Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-lg flex items-center justify-center z-50 p-4">
          <div className="bg-white/15 backdrop-blur-2xl border border-white/30 rounded-3xl shadow-2xl p-6 sm:p-8 max-w-sm sm:max-w-md w-full mx-4 ">
            {!modalType ? (
              // Initial choice modal
              <>
                <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8 text-center text-white drop-shadow-lg">
                  Choose an Option
                </h2>
                <div className="space-y-4">
                  <button
                    onClick={handleJoinRoom}
                    className="relative cursor-pointer w-full h-14 text-xl rounded-2xl bg-blue-600 text-white overflow-hidden group z-10 hover:text-white duration-1000"
                  >
                    <span className="absolute bg-blue-700 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-400 duration-700 origin-center transform transition-all"></span>
                    <span className="absolute bg-blue-800 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-600 duration-500 origin-center transform transition-all"></span>
                    Join Room
                  </button>
                  <button
                    onClick={handleCreateRoom}
                    className="relative cursor-pointer w-full h-14 text-xl rounded-2xl bg-green-600 text-white overflow-hidden group z-10 hover:text-white duration-1000"
                  >
                    <span className="absolute bg-green-700 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-400 duration-700 origin-center transform transition-all"></span>
                    <span className="absolute bg-green-800 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-600 duration-500 origin-center transform transition-all"></span>
                    Create Room
                  </button>
                  <button
                    onClick={closeModal}
                    className="relative cursor-pointer w-full h-14 text-xl rounded-2xl bg-gray-600 text-white overflow-hidden group z-10 hover:text-white duration-1000"
                  >
                    <span className="absolute bg-gray-700 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-400 duration-700 origin-center transform transition-all"></span>
                    <span className="absolute bg-gray-800 w-full h-64 rounded-full  group-hover:scale-100 scale-0 -z-10  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:duration-600 duration-500 origin-center transform transition-all"></span>
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              // Create room modal
              <>
                <h2 className="text-xl sm:text-2xl text-default font-bold mb-6 sm:mb-8 text-center text-white drop-shadow-lg">
                  Create Room
                </h2>
                <div className="space-y-6">
                  <div className="space-y-4">
                    <label className="text-lg font-medium text-white/90 drop-shadow-sm">
                      Room Type:
                    </label>
                    <div className="space-y-3">
                      <label className="flex items-center space-x-3 cursor-pointer p-3 rounded-xl bg-white/10 border border-white/20 backdrop-blur-sm hover:bg-white/20 hover:border-white/30 transition-all duration-300">
                        <input
                          type="radio"
                          name="roomType"
                          value="public"
                          checked={roomType === "public"}
                          onChange={(e) => setRoomType(e.target.value)}
                          className="w-5 h-5 text-green-500 bg-transparent border-2 border-white/50 focus:ring-green-500 focus:ring-2 rounded-full"
                        />
                        <span className="text-base text-white/90 font-medium">
                          Public Room
                        </span>
                      </label>
                      <label className="flex items-center space-x-3 cursor-pointer p-3 rounded-xl bg-white/10 border border-white/20 backdrop-blur-sm hover:bg-white/20 hover:border-white/30 transition-all duration-300">
                        <input
                          type="radio"
                          name="roomType"
                          value="private"
                          checked={roomType === "private"}
                          onChange={(e) => setRoomType(e.target.value)}
                          className="w-5 h-5 text-green-500 bg-transparent border-2 border-white/50 focus:ring-green-500 focus:ring-2 rounded-full"
                        />
                        <span className="text-base text-white/90 font-medium">
                          Private Room
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Password field for private rooms */}
                  {roomType === "private" && (
                    <div className="space-y-3 animate-fadeIn">
                      <label className="text-sm font-medium text-white/80">
                        Room Password:
                      </label>
                      <input
                        type="password"
                        placeholder="Enter room password..."
                        value={roomPassword}
                        onChange={(e) => setRoomPassword(e.target.value)}
                        className="w-full p-4 bg-white/10 border border-white/30 rounded-xl backdrop-blur-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-green-400/50 focus:border-green-400/50 transition-all duration-300 hover:bg-white/15 hover:border-white/40"
                      />
                    </div>
                  )}

                  <div className="space-y-3">
                    <button
                      onClick={createRoom}
                      disabled={roomType === "private" && !roomPassword.trim()}
                      className="group w-full cursor-pointer hover:bg-green-700 hover:text-white py-4 px-6 rounded-2xl font-medium border-2 hover:border-transparent text-green-200 bg-green-900 border-green-700"
                    >
                      <span className="relative z-10">Create Room</span>
                    </button>
                    <button
                      onClick={resetModal}
                      className="group w-full cursor-pointer hover:bg-gray-700 text-white py-4 px-6 rounded-2xl font-medium border-2 hover:border-transparent bg-gray-800 border-gray-600"
                    >
                      <span className="relative z-10">Back</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        /* Custom scrollbar */
        .modal-content::-webkit-scrollbar {
          width: 6px;
        }
        .modal-content::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.05);
          border-radius: 3px;
        }
        .modal-content::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.2);
          border-radius: 3px;
        }

        /* Enhanced shadow */
        .shadow-3xl {
          box-shadow: 0 35px 60px -12px rgba(0, 0, 0, 0.35);
        }

        /* Smooth gradient animation */
        @keyframes gradient-shift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
        .gradient-animate {
          background-size: 200% 200%;
          animation: gradient-shift 4s ease infinite;
        }
      `}</style>
      <div className="footer absolute w-full text-xs bottom-0 border backdrop-blur-lg bg-black/30 text-white/70 border-black/20 text-right pr-[3%]">
        Made with ❤️ by ID
      </div>
    </>
  );
}
