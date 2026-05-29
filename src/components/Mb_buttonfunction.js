/* eslint-disable @next/next/no-img-element */
import { useState, useRef, useEffect, useCallback } from "react";
import { ToastContainer, toast } from "react-toastify";
import io from "socket.io-client";
import { getApiUrl } from "../lib/apiClient";

export default function Mb_buttonfunction({
  // Props passed from parent component
  isNotesOpen,
  setIsNotesOpen,
  notesContent,
  setNotesContent,
  isLoadingNotes,
  isSaving,
  canEditNotes,
  handleNotesEditingStart,
  handleNotesEditingStop,
  roomId,
  socket: propSocket,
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
  setRoomSettings,
  setIsRoomAdmin,
  setRoomAdminId,
  setRoomCode,
  setRoomPassword,
  setRoomType,
}) {
  // Local socket fallback if propSocket is not provided
  const [fallbackSocket, setFallbackSocket] = useState(null);
  // Use either propSocket or fallbackSocket
  const socket = propSocket || fallbackSocket;

  // Function to fetch room settings
  const fetchRoomSettings = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/rooms/${roomId}/settings?userId=${currentUser?.id || ""}`
      );
      if (response.ok) {
        const data = await response.json();

        setRoomSettings(
          data.settings || {
            allowGuestNoteEditing: true,
            isViewOnlyMode: false,
          }
        );
        // Set admin status based on API response
        setIsRoomAdmin(data.isAdmin || false);
        setRoomAdminId(data.adminId || null);
        setRoomCode(data.roomCode || "");
        setRoomPassword(data.password || "");
        setRoomType(data.type || "");
      } else {
        // Only log actual errors, not valid response objects
        const errorText = await response.text();
        console.error(
          `Settings API returned error: ${response.status} ${response.statusText}. Body:`,
          errorText
        );
      }
    } catch (error) {
      console.error("Error fetching room settings:", error);
    }
  }, [
    roomId,
    currentUser,
    setRoomSettings,
    setIsRoomAdmin,
    setRoomAdminId,
    setRoomCode,
    setRoomPassword,
    setRoomType,
  ]);

  const [showEditWarning, setShowEditWarning] = useState(false);
  const [editingUserName, setEditingUserName] = useState("");
  // Use Map for reliable userId-based tracking
  const [localCurrentlyEditing, setLocalCurrentlyEditing] = useState(new Map());
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const timerRef = useRef(null);

  const [showConfirmationFor, setShowConfirmationFor] = useState(null);
  const [confirmationTimer, setConfirmationTimer] = useState(null);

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
    }, 5000);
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

  // Fixed confirmRemoveUser function
  const confirmRemoveUser = (userId) => {
    console.log(
      "[Mb_buttonfunction] Confirming removal for user:",
      userId,
      "from room:",
      roomId,
      "Socket connected:",
      !!socket
    );

    if (socket && socket.connected) {
      console.log("[Mb_buttonfunction] Emitting remove-user-from-room:", {
        roomId,
        userId,
      });
      socket.emit("remove-user-from-room", { roomId, userId });
      console.log("[Mb_buttonfunction] Emitted remove-user-from-room", {
        roomId,
        userId,
      });

      // Optimistically update local state
      setLocalRoomUsers((prevUsers) =>
        prevUsers.filter((user) => user.id !== userId)
      );
    } else {
      console.warn(
        "[Mb_buttonfunction] Socket not available or not connected, cannot remove user"
      );
      alert("Connection error. Please try again.");
    }

    // Clean up confirmation state
    if (confirmationTimer) {
      clearTimeout(confirmationTimer);
      setConfirmationTimer(null);
    }
    setShowConfirmationFor(null);
  };

  // cancelRemoveUser function
  const cancelRemoveUser = () => {
    console.log("cancelRemoveUser called");

    // Clear the timer since user clicked Cancel
    if (confirmationTimer) {
      clearTimeout(confirmationTimer);
      setConfirmationTimer(null);
    }

    setShowConfirmationFor(null);
  };

  // Clean up timer on component unmount
  useEffect(() => {
    return () => {
      if (confirmationTimer) {
        clearTimeout(confirmationTimer);
      }
    };
  }, [confirmationTimer]);

  const handleButtonClick = (buttonName) => {
    console.log(`${buttonName} clicked`);

    // Handling specific button actions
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

  // Enhanced socket event handler with debugging
  useEffect(() => {
    if (!socket) return;

    const handleEditingNotes = ({ userId, userName, isEditing, clientId }) => {
      console.log("[MOBILE DEBUG] Received user-editing-notes event:", {
        userId,
        userName,
        isEditing,
        roomId,
        currentUserId: currentUser?.id,
        currentUserName: currentUser?.name,
      });

      setLocalCurrentlyEditing((prev) => {
        const newMap = new Map(prev);
        console.log(
          "[MOBILE DEBUG] Previous editing map:",
          Array.from(prev.entries())
        );

        if (isEditing) {
          const key = `${String(userId)}:${String(clientId || "unknown")}`;
          newMap.set(key, { userId, userName, clientId });
          console.log(
            "[MOBILE DEBUG] Added user to editing map:",
            key,
            userName
          );
        } else {
          const key = `${String(userId)}:${String(clientId || "unknown")}`;
          newMap.delete(key);
          console.log("[MOBILE DEBUG] Removed user from editing map:", key);
        }

        console.log(
          "[MOBILE DEBUG] New editing map:",
          Array.from(newMap.entries())
        );

        // Additional debug: Check if this affects current user
        const othersEditing = Array.from(newMap.values()).filter(
          (user) => user.userId !== currentUser?.id
        );
        console.log("[MOBILE DEBUG] Others currently editing:", othersEditing);

        return newMap;
      });
    };

    socket.on("user-editing-notes", handleEditingNotes);

    // Redirect to homescreen if removed from room
    const handleRemovedFromRoom = ({ roomId: removedRoomId }) => {
      if (String(removedRoomId) === String(roomId)) {
          toast.error("You have been removed from the room by the admin.", {
            position: "top-right",
            autoClose: 1200,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "light",
            transition: "Bounce",
          });
          setTimeout(() => {
            window.location.href = "/";
          }, 1200);
      }
    };
    socket.on("removed-from-room", handleRemovedFromRoom);

    return () => {
      socket.off("user-editing-notes", handleEditingNotes);
      socket.off("removed-from-room", handleRemovedFromRoom);
    };
  }, [socket, roomId, currentUser?.id]);

  // Cross-tab fallback: listen to localStorage editing flag to show red banner without sockets
  useEffect(() => {
    const storageKey = `notesEditing:${roomId}`;
    const handleStorage = (e) => {
      if (e.key !== storageKey) return;
      try {
        const data = e.newValue ? JSON.parse(e.newValue) : null;
        setLocalCurrentlyEditing((prev) => {
          const newMap = new Map(prev);
          const tabClientId = data?.clientId || "local";
          const key = `${String(data?.userId)}:${String(tabClientId)}`;
          if (data && data.isEditing) {
            newMap.set(key, {
              userId: data.userId,
              userName: data.userName,
              clientId: tabClientId,
            });
          } else if (data && !data.isEditing) {
            newMap.delete(key);
          } else if (!data) {
            // cleared
            Array.from(newMap.keys()).forEach((k) => {
              if (k.startsWith(`${String(currentUser?.id)}:`)) newMap.delete(k);
            });
          }
          return newMap;
        });
      } catch (_err) {
        // ignore parse errors
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [roomId, currentUser?.id]);

  // Debounced auto-save: only save if content changed
  const [lastSavedNotes, setLastSavedNotes] = useState("");
  // Store Google Doc link for this room's notes
  const [googleDocLink, setGoogleDocLink] = useState("");

  // Fetch Google Doc link when notes panel is opened
  useEffect(() => {
    if (isNotesOpen && roomId) {
      fetch(getApiUrl(`/api/keep-notes/${roomId}`))
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.googleDocLink) setGoogleDocLink(data.googleDocLink);
        });
    }
  }, [isNotesOpen, roomId]);

  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      // Only save if content changed AND user is the current editor
      const isCurrentEditor = Array.from(localCurrentlyEditing.values()).some(
        (user) => user.userId === currentUser?.id
      );
      if (
        notesContent !== lastSavedNotes &&
        isCurrentEditor &&
        canEditNotes()
      ) {
        try {
          if (!roomId) return;
          const response = await fetch(getApiUrl(`/api/keep-notes/${roomId}`), {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ content: notesContent }),
          });
          if (response.ok) {
            setLastSavedNotes(notesContent);
            if (socket) {
              socket.emit("notes-updated", { roomId, content: notesContent });
            }
          }
        } catch (error) {
          console.error("Error saving notes:", error);
        }
      }
    }, 1000);
    return () => clearTimeout(timeoutId);
  }, [
    notesContent,
    lastSavedNotes,
    roomId,
    socket,
    localCurrentlyEditing,
    currentUser,
    canEditNotes,
  ]);

  useEffect(() => {
    if (!propSocket && !fallbackSocket) {
      const SOCKET_SERVER_URL =
        process.env.NEXT_PUBLIC_SOCKET_SERVER_URL ||
        (typeof window !== "undefined" &&
        window.location.hostname !== "localhost"
          ? "https://melomind-delta.vercel.app/"
          : "http://localhost:3000");
      const newSocket = io(SOCKET_SERVER_URL, {
        transports: ["polling", "websocket"],
        upgrade: true,
        rememberUpgrade: false,
      });
      setFallbackSocket(newSocket);
      return () => {
        newSocket.disconnect();
      };
    }
  }, [propSocket, fallbackSocket]);

  // Local user list state for mobile
  const [localRoomUsers, setLocalRoomUsers] = useState(roomUsers || []);

  // Listen for room-users and removed-from-room events
  useEffect(() => {
    if (!socket) return;

    // Update local user list when room-users event is received
    const handleRoomUsers = (users) => {
      console.log("[Mb_buttonfunction] Received room-users:", users);
      setLocalRoomUsers(users);
    };
    socket.on("room-users", handleRoomUsers);

      return () => {
        socket.off("room-users", handleRoomUsers);
      };
  }, [socket, roomId]);

  // Socket connection monitoring
  useEffect(() => {
    if (socket) {
      const handleConnect = () => {
        console.log("[Mb_buttonfunction] Socket connected");
      };

      const handleDisconnect = () => {
        console.log("[Mb_buttonfunction] Socket disconnected");
      };

      socket.on("connect", handleConnect);
      socket.on("disconnect", handleDisconnect);

      return () => {
        socket.off("connect", handleConnect);
        socket.off("disconnect", handleDisconnect);
      };
    }
  }, [socket]);

  useEffect(() => {
    if (
      !propSocket &&
      fallbackSocket &&
      fallbackSocket.connected &&
      roomId &&
      currentUser
    ) {
      fallbackSocket.emit("join-room", { roomId, user: currentUser });
      console.log(
        "[Mb_buttonfunction] Fallback socket joined room:",
        roomId,
        currentUser
      );
    }
  }, [propSocket, fallbackSocket, roomId, currentUser]);

  useEffect(() => {
    if (fallbackSocket) {
      const handleConnect = () => {
        if (roomId && currentUser) {
          fallbackSocket.emit("join-room", { roomId, user: currentUser });
          console.log(
            "[Mb_buttonfunction] Fallback socket joined room on connect:",
            roomId,
            currentUser
          );
        }
      };
      fallbackSocket.on("connect", handleConnect);
      // Immediately join if already connected
      if (fallbackSocket.connected && roomId && currentUser) {
        fallbackSocket.emit("join-room", { roomId, user: currentUser });
        console.log(
          "[Mb_buttonfunction] Fallback socket joined room immediately:",
          roomId,
          currentUser
        );
      }
      return () => {
        fallbackSocket.off("connect", handleConnect);
      };
    }
  }, [fallbackSocket, roomId, currentUser]);

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition="Bounce"
      />
      <div className="relative lg:hidden md:hidden">
        {/* Main Button Container */}
        <div className="relative">
          {/* Main OK Button */}
          <button
            className={`absolute px-5 py-3 cursor-pointer bg-gray-800/60 text-white font-semibold left-[5vw] top-[18vh] rounded-full shadow-xl hover:shadow-2xl active:scale-95 transition-all duration-300 z-10 border border-white/20 backdrop-blur-sm `}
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
                className={`absolute px-6 py-3 bg-transparent cursor-pointer backdrop-blur-md border border-rose-200/50 text-rose-600 font-medium rounded-full shadow-lg hover:shadow-xl hover:bg-rose-50/80 hover:border-rose-300/50 hover:-translate-y-0.5 active:scale-95 transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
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
                className={`absolute cursor-pointer px-6 py-3 bg-transparent backdrop-blur-md border border-blue-200/50 text-blue-600 font-medium rounded-full shadow-lg hover:shadow-xl hover:bg-blue-50/80 hover:border-blue-300/50 hover:-translate-y-0.5 active:scale-95 transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                  isAnimated
                    ? "left-[20vw] top-[18vh] opacity-100 translate-x-0 scale-100"
                    : "left-[5vw] top-[18vh] opacity-0 -translate-x-1 scale-95"
                }`}
                style={{
                  transform: isAnimated
                    ? "translateX(0)"
                    : "translateX(-120px)",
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
                <span className="cursor-pointer">⚙️</span>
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
                <h3 className="text-lg cursor-text font-bold text-white mb-2 dark:text-gray-200">
                  Collaborative Notes
                </h3>
                {isSaving && (
                  <div className="flex items-center space-x-1 text-xs text-blue-400 mt-2 dark:text-blue-300">
                    <div className="animate-spin cursor-text rounded-full h-3 w-3 border-b border-blue-400"></div>
                    <span>Saving...</span>
                  </div>
                )}
              </div>
              <button
                onClick={() => setIsNotesOpen(false)}
                className="text-gray-400 cursor-pointer hover:text-white transition-colors ml-4 flex-shrink-0 "
              >
                ✕
              </button>
            </div>

            {/* Notes Content */}
            <div className="flex-1 flex flex-col p-4 overflow-hidden">
              {/* Enhanced Editing Lock/Info Banner with debugging */}
              {(() => {
                // Use only the socket-synced editing state for all users
                const uniqueEditors = Array.from(
                  localCurrentlyEditing.values()
                ).filter(
                  (user, idx, arr) =>
                    arr.findIndex((u) => u.userId === user.userId) === idx
                );
                if (uniqueEditors.length > 0) {
                  const editorNames = uniqueEditors
                    .map((user) => user.userName)
                    .join(", ");
                  return (
                    <>
                      <div className="mb-1 p-2 bg-blue-500 bg-opacity-20 rounded-lg flex-shrink-0 ">
                        <p className="text-blue-200 cursor-text text-xs">
                          Currently editing: {editorNames}.
                        </p>
                      </div>
                      <p className="text-red-400 pb-2 text-md text-bold cursor-text text-xs">
                        To avoid conflict come back later.
                      </p>
                    </>
                  );
                }
                return null;
              })()}

              {/* Access Control Message */}
              {currentUser?.isGuest && (
                <div className="mb-2 p-2 bg-blue-500 bg-opacity-20 rounded-lg border border-blue-400 border-opacity-30 flex-shrink-0 dark:bg-blue-900/30 dark:border-blue-700">
                  <div className="text-center">
                    <p className="text-blue-200 cursor-text text-sm font-medium mb-1 dark:text-blue-300">
                      🔒 Want to edit notes? Please login first!
                    </p>
                    <p className="text-blue-300 cursor-text text-xs mb-2 dark:text-blue-400">
                      Guest users can view notes but need to sign in to make
                      edits
                    </p>
                    <button
                      onClick={() => (window.location.href = "/")}
                      className="px-3 py-1 bg-blue-600 cursor-pointer hover:bg-blue-700 text-white text-xs rounded-lg transition-colors duration-200 dark:bg-blue-700 dark:hover:bg-blue-600"
                    >
                      Go to Login
                    </button>
                  </div>
                </div>
              )}

              {/* View-Only Mode Message */}
              {!currentUser?.isGuest && roomSettings?.isViewOnlyMode && (
                <div className="mb-2 p-2 bg-yellow-500 bg-opacity-20 rounded-lg flex-shrink-0 dark:bg-yellow-900/30">
                  <p className="text-yellow-200 text-xs cursor-text text-center dark:text-yellow-300">
                    This room is in view-only mode
                  </p>
                </div>
              )}

              {/* Single Text Editor */}
              <div className="flex-1 min-h-0">
                {isLoadingNotes ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                      <p className="text-gray-400 cursor-text text-sm dark:text-gray-500">
                        Loading notes...
                      </p>
                    </div>
                  </div>
                ) : (
                  <textarea
                    value={notesContent}
                    onChange={(e) => setNotesContent(e.target.value)}
                    onFocus={(e) => {
                      // Check if someone else is already editing
                      const othersEditing = Array.from(
                        localCurrentlyEditing.values()
                      ).some(
                        (user) =>
                          String(user.userId) !== String(currentUser?.id)
                      );
                      // -------------------------------------------------------------------------------------------------------------------------------
                      if (othersEditing) {
                        // Don't allow focus if someone else is editing
                        e.target.blur();
                        return;
                      }

                      // Update local state immediately
                      setLocalCurrentlyEditing((prev) => {
                        const newMap = new Map(prev);
                        if (currentUser) {
                          const key = `${String(currentUser.id)}:${String(
                            (socket && socket.id) || "local"
                          )}`;
                          newMap.set(key, {
                            userId: currentUser.id,
                            userName: currentUser.name,
                            clientId: socket && socket.id,
                          });
                        }
                        return newMap;
                      });

                      // Emit socket event
                      if (socket && currentUser && roomId) {
                        socket.emit("user-editing-notes", {
                          roomId,
                          userId: currentUser.id,
                          userName: currentUser.name,
                          isEditing: true,
                        });
                      }
                      // Cross-tab signal
                      try {
                        localStorage.setItem(
                          `notesEditing:${roomId}`,
                          JSON.stringify({
                            roomId,
                            userId: currentUser?.id,
                            userName: currentUser?.name,
                            clientId: socket && socket.id,
                            isEditing: true,
                          })
                        );
                      } catch (_e) {}

                      if (typeof handleNotesEditingStart === "function") {
                        handleNotesEditingStart(e);
                      }
                    }}
                    onBlur={(e) => {
                      // Update local state immediately
                      setLocalCurrentlyEditing((prev) => {
                        const newMap = new Map(prev);
                        if (currentUser) {
                          const key = `${String(currentUser.id)}:${String(
                            (socket && socket.id) || "local"
                          )}`;
                          newMap.delete(key);
                        }
                        return newMap;
                      });

                      // Emit socket event
                      if (socket && currentUser && roomId) {
                        socket.emit("user-editing-notes", {
                          roomId,
                          userId: currentUser.id,
                          userName: currentUser.name,
                          isEditing: false,
                        });
                      }
                      // Cross-tab signal
                      try {
                        localStorage.setItem(
                          `notesEditing:${roomId}`,
                          JSON.stringify({
                            roomId,
                            userId: currentUser?.id,
                            userName: currentUser?.name,
                            clientId: socket && socket.id,
                            isEditing: false,
                          })
                        );
                      } catch (_e) {}

                      if (typeof handleNotesEditingStop === "function") {
                        handleNotesEditingStop(e);
                      }
                    }}
                    disabled={
                      !canEditNotes() ||
                      Array.from(localCurrentlyEditing.values()).some(
                        (user) =>
                          String(user.userId) !== String(currentUser?.id)
                      )
                    }
                    placeholder="Start typing your collaborative notes here"
                    className={`w-full h-full bg-gray-800 bg-opacity-50 text-white p-4 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 resize-none font-mono leading-relaxed ${
                      !canEditNotes() ||
                      Array.from(localCurrentlyEditing.values()).some(
                        (user) =>
                          String(user.userId) !== String(currentUser?.id)
                      )
                        ? "cursor-not-allowed opacity-60"
                        : ""
                    } dark:bg-gray-700 dark:bg-opacity-50`}
                    style={{
                      pointerEvents: "auto",
                      minHeight: "200px",
                      resize: "both",
                      overflowX: "auto",
                    }}
                  />
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-600 p-4">
              <div className="flex justify-between items-center">
                <div className="text-xs text-gray-400">
                  <div className="flex items-center space-x-1">
                    <span className="cursor-text">📄</span>
                    <span className="cursor-text">
                      Auto-synced to Google Drive
                    </span>
                    {/* Open in Drive Button - always visible, disabled if no link */}
                    <button
                      className={`ml-2 px-2 py-1 cursor-pointer bg-green-600 hover:bg-green-700 text-white text-xs rounded flex items-center absolute right-6 gap-1 transition-colors duration-200 ${!googleDocLink ? 'opacity-50 cursor-not-allowed' : ''}`}
                      onClick={async () => {
                        if (!googleDocLink) return;
                        try {
                          // Show a loading message
                          const loadingMsg = document.createElement("div");
                          loadingMsg.innerText = "Syncing notes to Drive...";
                          loadingMsg.style.position = "fixed";
                          loadingMsg.style.top = "20px";
                          loadingMsg.style.left = "50%";
                          loadingMsg.style.transform = "translateX(-50%)";
                          loadingMsg.style.background = "#43A047";
                          loadingMsg.style.color = "white";
                          loadingMsg.style.padding = "8px 16px";
                          loadingMsg.style.borderRadius = "8px";
                          loadingMsg.style.zIndex = "9999";
                          document.body.appendChild(loadingMsg);

                          const res = await fetch(
                            getApiUrl(`/api/keep-notes/${roomId}`)
                          );
                          const data = await res.json();

                          // Wait a short delay to ensure Drive sync
                          await new Promise((resolve) =>
                            setTimeout(resolve, 800)
                          );

                          document.body.removeChild(loadingMsg);

                          if (data.googleDocLink) {
                            window.open(data.googleDocLink, "_blank");
                          } else {
                            toast.error("Failed to sync notes to Drive.", {
                              position: "top-right",
                              autoClose: 2000,
                              hideProgressBar: false,
                              closeOnClick: true,
                              pauseOnHover: true,
                              draggable: true,
                              progress: undefined,
                              theme: "light",
                              transition: "Bounce",
                            });
                          }
                        } catch (err) {
                          toast.error("Failed to sync notes to Drive.", {
                            position: "top-right",
                            autoClose: 2000,
                            hideProgressBar: false,
                            closeOnClick: true,
                            pauseOnHover: true,
                            draggable: true,
                            progress: undefined,
                            theme: "light",
                            transition: "Bounce",
                          });
                        }
                      }}
                      title={googleDocLink ? "Open notes document in Drive" : "Google Drive link not available yet"}
                      disabled={!googleDocLink}
                    >
                      <span>Open in Drive</span>
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2 cursor-text">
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
                className="text-gray-400 cursor-pointer hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-4 space-y-6">
              {/* Categories Section with Horizontal Scrollbar */}
              <div>
                <h3 className="text-white cursor-text font-semibold mb-4 text-sm">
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
                          className={`px-4 py-3 cursor-pointer rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap flex-shrink-0 ${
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
                    className="flex-1 h-2 appearance-none cursor-move rounded-full bg-transparent custom-slider"
                    style={{
                      "--progress": `${volume}%`,
                      "--track-color": darkMode ? "#38bdf8" : "#2563eb",
                    }}
                  />
                  <span className="text-white text-sm cursor-pointer font-bold min-w-[35px] bg-gray-700 bg-opacity-70 px-2 py-1 rounded">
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
                  <h3 className="text-white cursor-text font-semibold mb-4 text-sm">
                    Admin Controls
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300 text-sm">
                        Guest editing
                      </span>
                      <span className="text-gray-400 cursor-text text-xs px-2 py-1 bg-gray-700 rounded">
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
            <div className="flex flex-col p-4 border-b border-gray-600 ">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-white font-semibold text-lg">
                  Room Members
                </h3>
                <button
                  onClick={() => setIsUserListOpen(false)}
                  className="text-gray-400 cursor-pointer hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-xs text-gray-400 ">Room Code:</span>
                <span className="font-mono text-xs bg-gray-800 cursor-text px-2 py-1 rounded text-yellow-300 select-all">
                  {roomCode || "..."}
                </span>
              </div>
              {roomPassword && (
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-xs text-gray-400">Room Password:</span>
                  <span className="font-mono text-xs cursor-text bg-gray-800 px-2 py-1 rounded text-red-300 select-all">
                    {String(currentUser?.id) === String(roomAdminId)
                      ? roomPassword
                      : "****"}
                  </span>
                </div>
              )}
            </div>

            {/* User List */}
            <div className="p-4 max-h-96 overflow-y-scroll relative">
              <div className="space-y-3 modern-scrollbar">
                {(localRoomUsers && localRoomUsers.length > 0
                  ? localRoomUsers
                  : roomUsers
                )?.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 bg-gray-800 bg-opacity-50 rounded-lg hover:bg-opacity-70 transition-all duration-200 relative"
                  >
                    {/* Avatar and Name */}
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-10 h-10 rounded-full cursor-pointer flex items-center justify-center text-white text-xs font-bold border-2 ${
                          Array.from(
                            localCurrentlyEditing?.values() || []
                          ).some((editor) => editor.userId === user.id)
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
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log(
                          "[Mb_buttonfunction] Remove button clicked for user:",
                          user.id,
                          "CurrentUser:",
                          currentUser?.id,
                          "RoomAdminId:",
                          roomAdminId
                        );

                        const isAdmin =
                          String(currentUser?.id) === String(roomAdminId);
                        const isSelf = user.id === currentUser?.id;

                        if (isAdmin && !isSelf) {
                          // Check socket connection before showing confirmation
                          const workingSocket = propSocket || fallbackSocket;

                          if (!workingSocket) {
                            toast.error(
                              "No connection available. Please refresh the page.",
                              {
                                position: "top-right",
                                autoClose: 3000,
                                theme: "light",
                              }
                            );
                            return;
                          }

                          if (!workingSocket.connected) {
                            // Try to reconnect
                            workingSocket.connect();

                            // Wait for connection before proceeding
                            setTimeout(() => {
                              if (workingSocket.connected) {
                                // Show confirmation dialog after successful reconnection
                                setShowConfirmationFor(user.id);
                                const timer = setTimeout(() => {
                                  setShowConfirmationFor(null);
                                  setConfirmationTimer(null);
                                }, 5000);
                                setConfirmationTimer(timer);
                              } else {
                                toast.error(
                                  "Connection failed. Please refresh the page.",
                                  {
                                    position: "top-right",
                                    autoClose: 3000,
                                    theme: "light",
                                  }
                                );
                              }
                            }, 1500);
                            return;
                          }

                          // Show confirmation dialog
                          setShowConfirmationFor(user.id);

                          // Clear any existing timer
                          if (confirmationTimer) {
                            clearTimeout(confirmationTimer);
                            setConfirmationTimer(null);
                          }

                          // Set new timer for auto-hide after 5 seconds
                          const timer = setTimeout(() => {
                            setShowConfirmationFor(null);
                            setConfirmationTimer(null);
                          }, 5000);

                          setConfirmationTimer(timer);
                        } else {
                          console.log(
                            "[Mb_buttonfunction] Remove button disabled - not admin or trying to remove self"
                          );
                        }
                      }}
                      disabled={
                        !(
                          String(currentUser?.id) === String(roomAdminId) &&
                          user.id !== currentUser?.id
                        )
                      }
                      className={`p-2 rounded-full transition-colors cursor-pointer ${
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

                    {/* Confirmation Dialog for Removal */}
                    {user.id === showConfirmationFor && (
                      <div
                        className="fixed inset-0 z-[100] flex items-center justify-center"
                        style={{ pointerEvents: "auto" }}
                        onClick={(e) => {
                          if (e.target === e.currentTarget) {
                            cancelRemoveUser();
                          }
                        }}
                      >
                        {/* Blurred dark overlay */}
                        <div className="absolute inset-0 bg-black/40 border-black/40 rounded-lg backdrop-blur-lg transition-all duration-300" />
                        {/* Dialog box */}
                        <div
                          className="relative px-4 pt-4 pb-3 bg-red-500 bg-opacity-95 border border-red-400 rounded-2xl shadow-2xl backdrop-blur-xl w-full max-w-xs mx-auto flex flex-col items-center animate-fade-in"
                          style={{
                            zIndex: 101,
                            marginLeft: "18px",
                            marginRight: "18px",
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center space-x-4 mb-2">
                            <div className="flex-shrink-0 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md">
                              <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                className="text-red-600"
                              >
                                <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L5.268 18.5C4.498 20.333 5.46 22 7 22z" />
                              </svg>
                            </div>
                          </div>
                          <p className="text-white text-sm mb-4 text-center font-semibold">
                            Are you sure you want to remove{" "}
                            <span className="font-bold underline decoration-wavy decoration-yellow-300">
                              {user.name}
                            </span>{" "}
                            from the room?
                          </p>
                          <div className="flex justify-center gap-3 w-full">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                confirmRemoveUser(user.id);
                              }}
                              className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs rounded-lg font-semibold shadow transition-colors duration-200 w-1/2"
                            >
                              Remove
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                cancelRemoveUser();
                              }}
                              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white text-xs rounded-lg font-semibold shadow transition-colors duration-200 w-1/2"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Custom Scrollbar Styles */}
        <style jsx>{`
          /* Modern Scrollbar for User List */
          .modern-scrollbar {
            scrollbar-width: thin;
            scrollbar-color: #38bdf8 #18181b;
          }
          .modern-scrollbar::-webkit-scrollbar {
            width: 8px;
            background: #18181b;
            border-radius: 8px;
          }
          .modern-scrollbar::-webkit-scrollbar-thumb {
            background: linear-gradient(135deg, #38bdf8 0%, #2563eb 100%);
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(56, 189, 248, 0.15);
            transition: background 0.3s;
          }
          .modern-scrollbar::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(135deg, #2563eb 0%, #38bdf8 100%);
          }
          .modern-scrollbar::-webkit-scrollbar-track {
            background: #18181b;
            border-radius: 8px;
          }
          /* For Firefox */
          .modern-scrollbar {
            scrollbar-width: thin;
            scrollbar-color: #38bdf8 #18181b;
          }
          .custom-slider {
            background: linear-gradient(
              to right,
              var(--track-color) 0%,
              var(--track-color) var(--progress),
              #374151 var(--progress),
              #374151 100%
            );
          }
          .custom-slider::-webkit-slider-thumb {
            appearance: none;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            background: var(--track-color);
            cursor: pointer;
            border: 2px solid white;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          }
          .custom-slider::-moz-range-thumb {
            width: 20px;
            height: 20px;
            border-radius: 50%;
            background: var(--track-color);
            cursor: pointer;
            border: 2px solid white;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          }
          /* Dialog fade-in animation (moved from nested style) */
          .animate-fade-in {
            animation: fadeInDialog 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both;
          }
          @keyframes fadeInDialog {
            0% {
              opacity: 0;
              transform: scale(0.95) translateY(20px);
            }
            100% {
              opacity: 1;
              transform: scale(1) translateY(0);
            }
          }
        `}</style>
      </div>
    </>
  );
}
