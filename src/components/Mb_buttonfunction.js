/* eslint-disable @next/next/no-img-element */
import { useState, useRef, useEffect } from "react";

export default function Mb_buttonfunction({
  // Props passed from parent component
  isNotesOpen,
  setIsNotesOpen,
  notesContent,
  setNotesContent,
  isLoadingNotes,
  isSaving,
  currentlyEditing,
  canEditNotes,
  handleNotesEditingStart,
  handleNotesEditingStop,
  googleDocLink,
  roomId,
  roomUsers,
  isUserListOpen,
  setIsUserListOpen,
  roomCode,
  roomPassword,
  currentUser,
  roomAdminId,
  effectiveAdminId,
  handleRemoveUser,
  getInitials,
  getAvatarColor,
  isRoomAdmin,
  roomSettings,
  toggleMenu,
  isMenuOpen,
  musicCategories,
  selectedCategory,
  handleCategoryChange,
  volume,
  handleVolumeChange,
  darkMode,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const timerRef = useRef(null);


  // Auto-collapse after 4 seconds of inactivity (main menu)
  useEffect(() => {
    if (isOpen) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setIsAnimated(false);
        setTimeout(() => setIsOpen(false), 500);
      }, 4000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isOpen]);

  // --- Auto-close for Settings (Category) and User List Panels ---
  const menuCloseTimer = useRef(null);
  const userListCloseTimer = useRef(null);

  const handleMenuMouseLeave = () => {
    if (menuCloseTimer.current) clearTimeout(menuCloseTimer.current);
    menuCloseTimer.current = setTimeout(() => {
      if (isMenuOpen) toggleMenu();
    }, 3000);
  };
  const handleMenuMouseEnter = () => {
    if (menuCloseTimer.current) clearTimeout(menuCloseTimer.current);
  };

  const handleUserListMouseLeave = () => {
    if (userListCloseTimer.current) clearTimeout(userListCloseTimer.current);
    userListCloseTimer.current = setTimeout(() => {
      if (isUserListOpen) setIsUserListOpen(false);
    }, 3000);
  };
  const handleUserListMouseEnter = () => {
    if (userListCloseTimer.current) clearTimeout(userListCloseTimer.current);
  };

  const resetTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    if (isOpen) {
      timerRef.current = setTimeout(() => {
        setIsAnimated(false);
        setTimeout(() => {
          setIsOpen(false);
        }, 500);
      }, 10000);
    }
  };

  const handleMainButtonClick = () => {
    if (!isOpen) {
      // Open the menu
      setIsOpen(true);
      setTimeout(() => setIsAnimated(true), 50); // Small delay for smooth animation
    } else {
      // Close the menu
      setIsAnimated(false);
      setTimeout(() => setIsOpen(false), 500);
    }
    resetTimer();
  };

  const handleButtonClick = (buttonName) => {
    console.log(`${buttonName} clicked`);

    // Handle specific button actions
    switch (buttonName) {
      case "Notes":
        setIsNotesOpen(!isNotesOpen);
        break;
      case "ViewMore":
        toggleMenu();
        break;
      case "RoomMemberInfo":
        setIsUserListOpen(!isUserListOpen);
        break;
      default:
        break;
    }

    // Close the menu when any button is clicked
    setIsAnimated(false);
    setTimeout(() => setIsOpen(false), 500);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  };

  return (
    <div className="relative lg:hidden md:hidden">
      {/* Main Button Container */}
      <div className="relative">
        {/* Main OK Button */}
        <button
          className={`absolute px-5 py-3 bg-gray-800/60 text-white font-semibold left-[5vw] top-[18vh] rounded-full shadow-xl hover:shadow-2xl active:scale-95 transition-all duration-300 z-10 border border-white/20 backdrop-blur-sm `}
          onClick={handleMainButtonClick}
          onMouseEnter={resetTimer}
        >
          {isOpen ? "✕" : "☰"}
        </button>

        {/* Show the rest of the buttons only if isOpen is true */}
        {isOpen && (
          <>
            {/* Notes Button (B1) */}
            <button
              className={`absolute px-6 py-3 bg-transparent backdrop-blur-md border border-rose-200/50 text-rose-600 font-medium rounded-full shadow-lg hover:shadow-xl hover:bg-rose-50/80 hover:border-rose-300/50 hover:-translate-y-0.5 active:scale-95 transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isAnimated
                  ? "left-[12vw] top-[8vh]  opacity-100 translate-y-0 scale-100"
                  : "left-[5vw] top-[18vh] opacity-0 -translate-y-1 scale-95"
              }`}
              style={{
                transform: isAnimated ? "translateY(0)" : "translateY(-80px)",
              }}
              onClick={() => handleButtonClick("Notes")}
            >
              <img src="/icons8-note.png" alt="Notes" className="w-6 h-6" />
            </button>

            {/* View More Button (B2) */}
            <button
              className={`absolute px-6 py-3 bg-transparent backdrop-blur-md border border-blue-200/50 text-blue-600 font-medium rounded-full shadow-lg hover:shadow-xl hover:bg-blue-50/80 hover:border-blue-300/50 hover:-translate-y-0.5 active:scale-95 transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isAnimated
                  ? "left-[20vw] top-[18vh] opacity-100 translate-x-0 scale-100"
                  : "left-[5vw] top-[18vh] opacity-0 -translate-x-1 scale-95"
              }`}
              style={{
                transform: isAnimated ? "translateX(0)" : "translateX(-120px)",
              }}
              onClick={() => handleButtonClick("ViewMore")}
            >
              <img src="/view-more.png" alt="view more" className="w-6 h-6" />
            </button>

            {/* Room Members Button (B3) */}
            <button
              className={`absolute px-6 py-3 bg-transparent backdrop-blur-md border border-amber-200/50 text-amber-600 font-medium rounded-full shadow-lg hover:shadow-xl hover:bg-amber-50/80 hover:border-amber-300/50 hover:-translate-y-0.5 active:scale-95 transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isAnimated
                  ? "left-[12vw] top-[28vh] opacity-100 translate-y-0 scale-100"
                  : "left-[5vw] top-[18vh] opacity-0 translate-y-1 scale-95"
              }`}
              style={{
                transform: isAnimated ? "translateY(0)" : "translateY(80px)",
              }}
              onClick={() => handleButtonClick("RoomMemberInfo")}
            >
              <span>⚙️</span>
            </button>
          </>
        )}
      </div>

      {/* Notes Panel - Mobile Version */}
      {isNotesOpen && (
        <div className="fixed left-4 top-20 w-80 h-96 bg-black bg-opacity-90 backdrop-blur-xl rounded-3xl border border-gray-400 border-opacity-50 shadow-2xl z-45 flex flex-col">
          {/* Notes Header */}
          <div className="flex justify-between items-start p-4 border-b border-gray-600">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-white mb-2 dark:text-gray-200">
                Collaborative Notes
              </h3>
              {isSaving && (
                <div className="flex items-center space-x-1 text-xs text-blue-400 mt-2 dark:text-blue-300">
                  <div className="animate-spin rounded-full h-3 w-3 border-b border-blue-400"></div>
                  <span>Saving...</span>
                </div>
              )}
            </div>
            <button
              onClick={() => setIsNotesOpen(false)}
              className="text-gray-400 hover:text-white transition-colors ml-4 flex-shrink-0 dark:text-gray-300 dark:hover:text-gray-100"
            >
              ✕
            </button>
          </div>

          {/* Notes Content */}
          <div className="flex-1 flex flex-col p-4 overflow-hidden">
            {/* Currently Editing Indicator */}
            {currentlyEditing?.size > 0 && (
              <div className="mb-2 p-2 bg-blue-500 bg-opacity-20 rounded-lg flex-shrink-0 dark:bg-blue-900/30">
                <p className="text-blue-200 text-xs dark:text-blue-300">
                  Currently editing:{" "}
                  {Array.from(currentlyEditing)
                    .map((user) => user.userName)
                    .join(", ")}
                </p>
              </div>
            )}

            {/* Access Control Message */}
            {currentUser?.isGuest && (
              <div className="mb-2 p-2 bg-blue-500 bg-opacity-20 rounded-lg border border-blue-400 border-opacity-30 flex-shrink-0 dark:bg-blue-900/30 dark:border-blue-700">
                <div className="text-center">
                  <p className="text-blue-200 text-sm font-medium mb-1 dark:text-blue-300">
                    🔒 Want to edit notes? Please login first!
                  </p>
                  <p className="text-blue-300 text-xs mb-2 dark:text-blue-400">
                    Guest users can view notes but need to sign in to make edits
                  </p>
                  <button
                    onClick={() => (window.location.href = "/")}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-lg transition-colors duration-200 dark:bg-blue-700 dark:hover:bg-blue-600"
                  >
                    Go to Login
                  </button>
                </div>
              </div>
            )}

            {/* View-Only Mode Message */}
            {!currentUser?.isGuest && roomSettings?.isViewOnlyMode && (
              <div className="mb-2 p-2 bg-yellow-500 bg-opacity-20 rounded-lg flex-shrink-0 dark:bg-yellow-900/30">
                <p className="text-yellow-200 text-xs text-center dark:text-yellow-300">
                  This room is in view-only mode
                </p>
              </div>
            )}

            {/* Text Editor */}
            <div className="flex-1">
              {isLoadingNotes ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                    <p className="text-gray-400 text-sm dark:text-gray-500">
                      Loading notes...
                    </p>
                  </div>
                </div>
              ) : (
                <textarea
                  value={notesContent}
                  onChange={(e) => setNotesContent(e.target.value)}
                  onFocus={handleNotesEditingStart}
                  onBlur={handleNotesEditingStop}
                  disabled={!canEditNotes()}
                  placeholder="Start typing your collaborative notes here"
                  className={`w-full h-full bg-gray-800 bg-opacity-50 text-white p-4 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 resize-none font-mono leading-relaxed ${
                    !canEditNotes() ? "cursor-not-allowed opacity-60" : ""
                  } dark:bg-gray-700 dark:bg-opacity-50`}
                />
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-600 p-4">
            <div className="flex justify-between items-center">
              <div className="text-xs text-gray-400">
                <div className="flex items-center space-x-1">
                  <span>📄</span>
                  <span>Auto-synced to Google Drive</span>
                </div>
              </div>
              {googleDocLink && (
                <button
                  className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-full transition-colors"
                  onClick={async () => {
                    try {
                      const loadingMsg = document.createElement("div");
                      loadingMsg.innerText = "Syncing notes to Drive...";
                      loadingMsg.style.position = "fixed";
                      loadingMsg.style.top = "20px";
                      loadingMsg.style.left = "50%";
                      loadingMsg.style.transform = "translateX(-50%)";
                      loadingMsg.style.background = "#2563eb";
                      loadingMsg.style.color = "white";
                      loadingMsg.style.padding = "8px 16px";
                      loadingMsg.style.borderRadius = "8px";
                      loadingMsg.style.zIndex = "9999";
                      document.body.appendChild(loadingMsg);

                      const res = await fetch(`/api/keep-notes/${roomId}`);
                      const data = await res.json();

                      await new Promise((resolve) => setTimeout(resolve, 1200));
                      document.body.removeChild(loadingMsg);

                      if (data.googleDocLink) {
                        window.open(data.googleDocLink, "_blank");
                      } else {
                        alert("Failed to sync notes to Drive.");
                      }
                    } catch {
                      alert("Failed to sync notes to Drive.");
                    }
                  }}
                >
                  Open in Drive
                </button>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Changes are automatically saved and synced with all room members
            </p>
          </div>
        </div>
      )}

      {/* Settings Menu Panel - Mobile Version */}
      {isMenuOpen && (
        <div
          className="fixed left-4 top-20 w-80 max-h-[70vh] bg-black bg-opacity-90 backdrop-blur-xl rounded-3xl border border-gray-400 border-opacity-50 shadow-2xl z-45 overflow-y-auto"
          onPointerLeave={handleMenuMouseLeave}
          onPointerEnter={handleMenuMouseEnter}
        >
          {/* Header */}
          <div className="flex justify-between items-center p-4 border-b border-gray-600">
            <h3 className="text-white font-semibold text-lg">Settings</h3>
            <button
              onClick={toggleMenu}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>

          <div className="p-4 space-y-6">
            {/* Categories Section with Horizontal Scrollbar */}
            <div>
              <h3 className="text-white font-semibold mb-4 text-sm">
                Category
              </h3>
              <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
                <div
                  className="flex gap-2 pb-2"
                  style={{ minWidth: "max-content" }}
                >
                  {Object.entries(musicCategories || {}).map(
                    ([key, category]) => (
                      <button
                        key={key}
                        onClick={() => handleCategoryChange(key)}
                        className={`px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap flex-shrink-0 ${
                          selectedCategory === key
                            ? "bg-white bg-opacity-80 text-black shadow-md"
                            : "bg-gray-700 bg-opacity-70 text-white hover:bg-gray-600 hover:bg-opacity-80"
                        }`}
                      >
                        {category.name}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Sound Section */}
            <div>
              <h3 className="text-white font-semibold mb-2 text-sm">Sound</h3>
              <div className="flex items-center space-x-3">
                <img
                  src="/volume.png"
                  alt="Volume"
                  className="w-6 h-6 object-contain"
                />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="flex-1 h-2 appearance-none cursor-pointer rounded-full bg-transparent custom-slider"
                  style={{
                    "--progress": `${volume}%`,
                    "--track-color": darkMode ? "#38bdf8" : "#2563eb",
                  }}
                />
                <span className="text-white text-sm font-bold min-w-[35px] bg-gray-700 bg-opacity-70 px-2 py-1 rounded">
                  {volume}%
                </span>
              </div>
              <div className="mt-3 text-center">
                <span className="text-gray-400 text-xs">
                  Tip: Use your device volume controls for immediate effect
                </span>
              </div>
            </div>

            {/* Admin Controls */}
            {isRoomAdmin && (
              <div className="pt-4 border-t border-gray-600">
                <h3 className="text-white font-semibold mb-4 text-sm">
                  🛡️ Admin Controls
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300 text-sm">Guest editing</span>
                    <span className="text-gray-400 text-xs px-2 py-1 bg-gray-700 rounded">
                      Login required
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* User List Panel - Mobile Version */}
      {isUserListOpen && (
        <div
          className="fixed left-4 top-20 w-80 max-h-[70vh] bg-black bg-opacity-90 backdrop-blur-xl rounded-3xl border border-gray-400 border-opacity-50 shadow-2xl z-45"
          onPointerLeave={handleUserListMouseLeave}
          onPointerEnter={handleUserListMouseEnter}
        >
          {/* Header */}
          <div className="flex flex-col p-4 border-b border-gray-600">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-white font-semibold text-lg">Room Members</h3>
              <button
                onClick={() => setIsUserListOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-xs text-gray-400">Room Code:</span>
              <span className="font-mono text-xs bg-gray-800 px-2 py-1 rounded text-yellow-300 select-all">
                {roomCode || "..."}
              </span>
            </div>
            {roomPassword && (
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-xs text-gray-400">Room Password:</span>
                <span className="font-mono text-xs bg-gray-800 px-2 py-1 rounded text-red-300 select-all">
                  {String(currentUser?.id) === String(roomAdminId)
                    ? roomPassword
                    : "****"}
                </span>
              </div>
            )}
          </div>

          {/* User List */}
          <div className="p-4 max-h-96 overflow-y-auto">
            <div className="space-y-3">
              {roomUsers?.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-3 bg-gray-800 bg-opacity-50 rounded-lg hover:bg-opacity-70 transition-all duration-200"
                >
                  {/* Avatar and Name */}
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 ${
                        Array.from(currentlyEditing || []).some(
                          (editor) => editor.userId === user.id
                        )
                          ? "border-blue-400 ring-2 ring-blue-400 ring-opacity-50"
                          : "border-white/60"
                      } ${
                        user.isGuest ? "bg-gray-600" : getAvatarColor(user.id)
                      }`}
                    >
                      {user.isGuest ? "👤" : getInitials(user.name)}
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">
                        {user.name}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        {user.id === currentUser?.id && (
                          <span className="text-green-300 text-xs bg-green-600 bg-opacity-30 px-2 py-1 rounded-full">
                            You
                          </span>
                        )}
                        {effectiveAdminId &&
                          String(user.id) === String(effectiveAdminId) && (
                            <span className="text-yellow-300 text-xs bg-yellow-600 bg-opacity-50 px-2 py-1 rounded-full font-bold border border-yellow-400">
                              👑 Admin
                            </span>
                          )}
                      </div>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => {
                      if (
                        String(currentUser?.id) === String(roomAdminId) &&
                        user.id !== currentUser?.id
                      ) {
                        handleRemoveUser(user.id, user.name);
                      }
                    }}
                    disabled={
                      !(
                        String(currentUser?.id) === String(roomAdminId) &&
                        user.id !== currentUser?.id
                      )
                    }
                    className={`p-2 rounded-full transition-colors ${
                      String(currentUser?.id) === String(roomAdminId) &&
                      user.id !== currentUser?.id
                        ? "text-red-400 hover:text-red-300 hover:bg-red-500 hover:bg-opacity-20 cursor-pointer"
                        : "text-gray-600 cursor-not-allowed opacity-50"
                    }`}
                    title={
                      String(currentUser?.id) !== String(roomAdminId)
                        ? "Only admins can remove users"
                        : user.id === currentUser?.id
                        ? "You cannot remove yourself"
                        : "Remove user from room"
                    }
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Custom Scrollbar Styles */}
      <style jsx>{`
        .scrollbar-thin {
          scrollbar-width: thin;
        }
        .scrollbar-thumb-gray-600::-webkit-scrollbar-thumb {
          background-color: #4b5563;
          border-radius: 6px;
        }
        .scrollbar-track-gray-800::-webkit-scrollbar-track {
          background-color: #1f2937;
          border-radius: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar {
          height: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background-color: #4b5563;
          border-radius: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background-color: #1f2937;
          border-radius: 6px;
        }
      `}</style>
    </div>
  );
}
