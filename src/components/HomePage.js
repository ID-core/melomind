"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ChatApp from "@/components/ChatApp.js";
import Navbar from "@/components/Navbar.js";


export default function HomePage() {
  const [showChat, setShowChat] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(""); // 'join' or 'create'
  const [roomType, setRoomType] = useState("public"); // 'public' or 'private'
  const [roomPassword, setRoomPassword] = useState("");
  const router = useRouter();

  const handleClickTryit = () => {
    setShowModal(true);
  };

  const handleJoinRoom = () => {
    setShowModal(false);
    router.push("/CreateRoom/joinRoom");
  };

  const handleCreateRoom = () => {
    setModalType("create");
  };

  const createRoom = () => {
    if (roomType === "private" && !roomPassword.trim()) {
      alert("Please enter a password for private room");
      return;
    }

    setShowModal(false);

    // Navigate to CreateRoom with parameters
    const params = new URLSearchParams({
      action: "create",
      type: roomType,
    });

    if (roomType === "private" && roomPassword) {
      params.append("password", roomPassword);
    }

    router.push(`/CreateRoom?${params.toString()}`);
  };

  const resetModal = () => {
    setModalType("");
    setRoomType("public");
    setRoomPassword("");
  };
  const closeModal = () => {
    setShowModal(false);
    resetModal();
  };

  if (showChat) {
    return <ChatApp onBack={() => setShowChat(false)} />;
  }

  return (
    <>
      <Navbar />
      <div
        className="flex flex-col w-[100vw] justify-center h-[80vh] bg-gray-100 dark:bg-gray-900 object-contain bg-cover bg-center relative"
        style={{
          backgroundImage: `url("https://cdn.prod.website-files.com/60890f6ac44206aef9237eb4/61bbac22591d544192a9acb2_bg-video-poster-00001.jpg")`,
        }}
      >
        <span className="text-4xl ml-30 font-bold text-left mb-8 text-white w-[40vw]">
          Meet,chat, and study together with friends and classmates
        </span>
        <span className="text-lg ml-30 text-left mb-4 text-white w-[40vw]">
          Join our community and enhance your learning experience!
        </span>
        <span>
          <button
            onClick={handleClickTryit}
            className="text-lg bg-white ml-30 p-4 rounded-full font-bold border text-left text-gray-600 mb-4 hover:bg-gray-100 transition-colors dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            Try it Now!!
          </button>
        </span>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-md w-full mx-4">
            {!modalType ? (
              // Initial choice modal
              <>
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-gray-200">
                  Choose an Option
                </h2>
                <div className="space-y-4">
                  <button
                    onClick={handleJoinRoom}
                    className="w-full bg-blue-500 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-600 transition-colors"
                  >
                    Join Room
                  </button>
                  <button
                    onClick={handleCreateRoom}
                    className="w-full bg-green-500 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-600 transition-colors"
                  >
                    Create Room
                  </button>
                  <button
                    onClick={closeModal}
                    className="w-full bg-gray-300 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-400 transition-colors dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              // Create room modal
              <>
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-gray-200">
                  Create Room
                </h2>
                <div className="space-y-4">
                  <div className="space-y-3">
                    <label className="text-lg font-medium text-gray-700 dark:text-gray-300">
                      Room Type:
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-3 cursor-pointer">
                        <input
                          type="radio"
                          name="roomType"
                          value="public"
                          checked={roomType === "public"}
                          onChange={(e) => setRoomType(e.target.value)}
                          className="w-4 h-4 text-green-600"
                        />
                        <span className="text-gray-700 dark:text-gray-300">Public Room</span>
                      </label>
                      <label className="flex items-center space-x-3 cursor-pointer">
                        <input
                          type="radio"
                          name="roomType"
                          value="private"
                          checked={roomType === "private"}
                          onChange={(e) => setRoomType(e.target.value)}
                          className="w-4 h-4 text-green-600"
                        />
                        <span className="text-gray-700 dark:text-gray-300">Private Room</span>
                      </label>
                    </div>
                  </div>

                  {/* Password field for private rooms */}
                  {roomType === "private" && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Room Password:
                      </label>
                      <input
                        type="password"
                        placeholder="Enter room password..."
                        value={roomPassword}
                        onChange={(e) => setRoomPassword(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      />
                    </div>
                  )}

                  <button
                    onClick={createRoom}
                    disabled={roomType === "private" && !roomPassword.trim()}
                    className="w-full bg-green-500 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed dark:disabled:bg-gray-700"
                  >
                    Create Room
                  </button>
                  <button
                    onClick={resetModal}
                    className="w-full bg-gray-300 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-400 transition-colors dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                  >
                    Back
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
