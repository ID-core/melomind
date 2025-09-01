/* eslint-disable @next/next/no-img-element */


import React, { useState, useRef, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import io from "socket.io-client";
import { useUser } from "@clerk/nextjs";


const musicCategories = {
  rain: {
    name: "Rain",
    url: "https://youtu.be/l-2hOKIrIyI?si=vxTgJy5aC6UR4ESs",
    embedId: "l-2hOKIrIyI",
    image: "https://i.makeagif.com/media/6-30-2018/S0ziTG.gif",
  },
  whiteNoise: {
    name: "White Noise",
    url: "https://youtu.be/yLOM8R6lbzg?si=XZlh9B0jTqtLxCZy",
    embedId: "yLOM8R6lbzg",
    image: "https://i.makeagif.com/media/6-30-2018/S0ziTG.gif",
  },
  environment: {
    name: "Environment Voices",
    url: "https://youtu.be/SgEQrUIKJ6Y?si=aAy7ORBo4gMyLNXP",
    embedId: "SgEQrUIKJ6Y",
    image:
      "https://i.pinimg.com/originals/13/8c/18/138c186cbc0aac770f95ffdcb6b75522.gif",
  },
  miracle: {
    name: "Miracle",
    url: "https://youtu.be/tqcgVzrnug0?si=MsjOivHAPZZtieOI",
    embedId: "tqcgVzrnug0",
    image:
      "https://i.pinimg.com/originals/41/fd/ca/41fdcaf2e6d363254ac687603726366b.gif",
  },
  focused: {
    name: "Focused",
    url: "https://www.youtube.com/live/DtYrxTp_1fA?si=G28lp1UCf031z0EH",
    embedId: "DtYrxTp_1fA",
    image:
      "https://i.pinimg.com/originals/69/b3/9f/69b39f6dab8b07dc4b1e5039054b9f50.gif",
  },
  calm: {
    name: "Calm",
    url: "https://youtu.be/f-i_nJLG2Is?si=SsFrS2Qq-_ketxzp",
    embedId: "f-i_nJLG2Is",
    image:
      "https://i.pinimg.com/originals/d8/6f/3a/d86f3ab8192f5589eca93cd7725ad8e4.gif",
  },
  healing: {
    name: "Healing",
    url: "https://youtu.be/yEGv99YVvGs?si=abc123",
    embedId: "yEGv99YVvGs",
    image:
      "https://i.pinimg.com/originals/c2/44/5d/c2445dd759cf52be7e37d294c62d730e.gif",
  },
};

const Page = () => {
  const params = useParams();
  const roomId = params.id;
  const { user: clerkUser, isLoaded } = useUser(); // Clerk authentication

  const [selectedCategory, setSelectedCategory] = useState("rain");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [volume, setVolume] = useState(50);
  const [player, setPlayer] = useState(null);
  const [socket, setSocket] = useState(null);
  const [roomUsers, setRoomUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [googleDocLink, setGoogleDocLink] = useState(null);
  const [notesContent, setNotesContent] = useState("");
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [currentlyEditing, setCurrentlyEditing] = useState(new Set());
  const [roomSettings, setRoomSettings] = useState({
    allowGuestNoteEditing: true,
    isViewOnlyMode: false,
  });
  const [isRoomAdmin, setIsRoomAdmin] = useState(false);
  const [roomAdminId, setRoomAdminId] = useState(null);
  // Fallback: If roomAdminId is null, use first user in roomUsers as admin
  const effectiveAdminId =
    roomAdminId !== null && roomAdminId !== undefined
      ? String(roomAdminId)
      : roomUsers.length > 0
      ? String(roomUsers[0].id)
      : null;

  //for mobile view
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const timerRef = useRef(null);
  // Auto-collapse after 10 seconds of inactivity
  useEffect(() => {
    if (isOpen) {
      // Clear existing timer
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      // Start new timer
      timerRef.current = setTimeout(() => {
        setIsAnimated(false);
        setTimeout(() => {
          setIsOpen(false);
        }, 500); // Wait for animation to complete
      }, 100000); // 10 seconds
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isOpen]);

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

  useEffect(() => {
    console.log(
      "[Admin Badge Debug] roomAdminId:",
      roomAdminId,
      typeof roomAdminId
    );
    console.log(
      "[Admin Badge Debug] effectiveAdminId:",
      effectiveAdminId,
      typeof effectiveAdminId
    );
    console.log(
      "[Admin Badge Debug] roomUsers:",
      roomUsers.map((u) => ({ id: u.id, type: typeof u.id, name: u.name }))
    );
    console.log("[Admin Badge Debug] currentUser:", currentUser);
  }, [roomAdminId, roomUsers, currentUser, effectiveAdminId]);
  const [roomCode, setRoomCode] = useState("");
  const [roomPassword, setRoomPassword] = useState("");
  const [roomType, setRoomType] = useState("");
  const [isUserListOpen, setIsUserListOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const iframeRef = useRef(null);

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

  // Initialize socket connection and join room
  useEffect(() => {
    if (!isLoaded) return; // Wait for Clerk to load

    console.log("Creating new socket connection");
    const newSocket = io("http://localhost:3000", {
      transports: ["polling", "websocket"],
      upgrade: true,
      rememberUpgrade: false,
    });
    console.log("Socket created:", newSocket);
    setSocket(newSocket);

    // Get current user info from Clerk or create guest user
    const getUserInfo = () => {
      // If Clerk user is authenticated, use that
      if (clerkUser && isLoaded) {
        console.log("Using Clerk user info");
        const userInfo = {
          id: clerkUser.id,
          name:
            clerkUser.fullName ||
            clerkUser.primaryEmailAddress?.emailAddress?.split("@")[0] ||
            "User",
          avatar: clerkUser.imageUrl || null,
          isGuest: false,
        };
        console.log("Clerk user info:", userInfo);
        return userInfo;
      }

      // If not authenticated, check for existing guest session
      try {
        const guestData = sessionStorage.getItem("guestUser");
        if (guestData) {
          console.log("Using existing guest session");
          const guest = JSON.parse(guestData);
          console.log("Guest user info:", guest);
          return guest;
        }
      } catch {
        console.log("No guest session found");
      }

      // Create new guest user with distinctive name
      console.log("Creating new guest user");
      const guestId = Date.now();
      const guestNumber = Math.floor(Math.random() * 9999) + 1;
      const guestUser = {
        id: guestId,
        name: `Guest_${guestNumber}`,
        avatar: null,
        isGuest: true,
        sessionId: guestId,
      };

      // Store guest identity in sessionStorage for persistence
      sessionStorage.setItem("guestUser", JSON.stringify(guestUser));
      console.log("New guest user info:", guestUser);

      return guestUser;
    };

    const user = getUserInfo();
    console.log("Setting current user:", user);
    setCurrentUser(user);

    // Wait for socket to connect before joining room
    newSocket.on("connect", async () => {
      console.log("Socket connected successfully!");
      console.log("User info:", user);

      // Join the room
      newSocket.emit("join-room", { roomId, user });
      console.log("Emitted join-room:", { roomId, user });
    });

    // Handle connection errors
    newSocket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
      console.error(
        "Error details:",
        error.message,
        error.description,
        error.context
      );
    });

    newSocket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });

    newSocket.on("error", (error) => {
      console.error("Socket.io error:", error);
    });

    // Listen for room users updates
    newSocket.on("room-users", (users) => {
      console.log("Received room-users:", users);
      console.log("Current user:", user);
      setRoomUsers(users);
    });

    // Listen for user joined
    newSocket.on("user-joined", (joinedUser) => {
      console.log("Received user-joined:", joinedUser);
      console.log("Current user:", user);
      setRoomUsers((prev) => {
        const exists = prev.find((u) => u.id === joinedUser.id);
        if (!exists) {
          return [...prev, joinedUser];
        }
        return prev;
      });
    });

    // Listen for user left
    newSocket.on("user-left", (userId) => {
      console.log("Received user-left:", userId);
      setRoomUsers((prev) => prev.filter((u) => u.id !== userId));
    });

    // Cleanup on unmount
    return () => {
      console.log("Cleaning up room page");
      if (roomId && user) {
        console.log("Emitting leave-room event");
        newSocket.emit("leave-room", { roomId, userId: user.id });
      }
      console.log("Disconnecting socket");
      newSocket.disconnect();
    };
  }, [roomId, clerkUser, isLoaded]);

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
  }, [roomId, currentUser]);

  // Fetch notes content when component mounts
  useEffect(() => {
    const fetchNotesContent = async () => {
      try {
        setIsLoadingNotes(true);
        const response = await fetch(`/api/keep-notes/${roomId}`);
        if (response.ok) {
          const data = await response.json();
          // Only set notes if file exists and not deleted
          if (data && !data.deleted) {
            setNotesContent(data.content || "");
            setGoogleDocLink(data.googleDocLink);
          } else {
            setNotesContent(""); // File deleted, show empty notes
            setGoogleDocLink(null);
          }
        } else {
          setNotesContent(""); // File deleted or not found
          setGoogleDocLink(null);
        }
      } catch (error) {
        setNotesContent(""); // File deleted or not found
        setGoogleDocLink(null);
        console.error("Error fetching notes content:", error);
      } finally {
        setIsLoadingNotes(false);
      }
    };

    if (roomId) {
      fetchNotesContent();
      // Only fetch room settings when we have user data (skip when undefined, allow null for guests)
      if (currentUser !== undefined) {
        fetchRoomSettings();
      }
    }
  }, [roomId, currentUser, fetchRoomSettings]);

  // Auto-save notes content with debouncing, only if edited
  const [lastSavedNotes, setLastSavedNotes] = useState("");
  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      // Only save if there are changes
      if (notesContent !== lastSavedNotes) {
        try {
          setIsSaving(true);
          const response = await fetch(`/api/keep-notes/${roomId}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              content: notesContent,
            }),
          });

          if (response.ok) {
            setLastSavedNotes(notesContent);
            // Emit content update to other users via socket
            if (socket) {
              socket.emit("notes-updated", { roomId, content: notesContent });
            }
          }
        } catch (error) {
          console.error("Error saving notes:", error);
        } finally {
          setIsSaving(false);
        }
      }
    }, 1000); // 1 second debounce

    return () => clearTimeout(timeoutId);
  }, [notesContent, lastSavedNotes, roomId, socket]);

  // Listen for notes updates from other users
  useEffect(() => {
    if (socket) {
      socket.on("notes-content-updated", (data) => {
        if (data.roomId === roomId) {
          setNotesContent(data.content);
        }
      });

      // Listen for editing status updates
      socket.on("user-editing-notes", ({ userId, userName, isEditing }) => {
        setCurrentlyEditing((prev) => {
          const newSet = new Set(prev);
          if (isEditing) {
            newSet.add({ userId, userName });
          } else {
            // Remove user from editing set
            newSet.forEach((user) => {
              if (user.userId === userId) {
                newSet.delete(user);
              }
            });
          }
          return newSet;
        });
      });

      // Listen for room settings updates
      socket.on("room-settings-updated", (settings) => {
        setRoomSettings(settings);
      });

      // Listen for user removal events
      socket.on("removed-from-room", ({ roomId: removedRoomId, reason }) => {
        console.log("[removed-from-room] Event received:", {
          removedRoomId,
          reason,
          localRoomId: roomId,
          typeRemovedRoomId: typeof removedRoomId,
          typeLocalRoomId: typeof roomId,
        });
        if (String(removedRoomId) === String(roomId)) {
          console.log(
            "[removed-from-room] Room ID match, showing alert and redirecting."
          );
          // Show a clear message and redirect (delay redirect to ensure alert is seen)
          setTimeout(() => {
            alert("You have been removed by the admin.");
            window.location.href = "/";
          }, 500);
        } else {
          console.log(
            "[removed-from-room] Room ID does not match, not redirecting."
          );
        }
      });

      socket.on("user-removed", ({ userName }) => {
        console.log(`User ${userName} was removed from the room`);
        // Room users will be updated via the regular room-users event
      });

      return () => {
        socket.off("notes-content-updated");
        socket.off("user-editing-notes");
        socket.off("room-settings-updated");
        socket.off("removed-from-room");
        socket.off("user-removed");
      };
    }
  }, [socket, roomId]);

  // Function to fetch notes content
  const fetchNotesContent = useCallback(async () => {
    setIsLoadingNotes(true);
    try {
      const response = await fetch(`/api/keep-notes/${roomId}`);
      if (response.ok) {
        const data = await response.json();
        setNotesContent(data.content || "");
        setGoogleDocLink(data.googleDocLink || "");
      } else {
        console.error("Failed to fetch notes");
      }
    } catch (error) {
      console.error("Error fetching notes:", error);
    } finally {
      setIsLoadingNotes(false);
    }
  }, [roomId]);

  // Fetch notes when notes panel is opened
  useEffect(() => {
    if (isNotesOpen && !notesContent) {
      fetchNotesContent();
    }
  }, [isNotesOpen, notesContent, fetchNotesContent]);

  const displayUsers = roomUsers.slice(0, 3);
  const remainingUsers = roomUsers.length - 3;

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  // Function to handle editing status
  const handleNotesEditingStart = () => {
    if (socket && currentUser) {
      socket.emit("user-editing-notes", {
        roomId,
        userId: currentUser.id,
        userName: currentUser.name,
        isEditing: true,
      });
    }
  };

  const handleNotesEditingStop = () => {
    if (socket && currentUser) {
      socket.emit("user-editing-notes", {
        roomId,
        userId: currentUser.id,
        userName: currentUser.name,
        isEditing: false,
      });
    }
  };

  // Function to check if current user can edit notes
  const canEditNotes = () => {
    if (roomSettings.isViewOnlyMode) return false;
    if (currentUser?.isGuest) return false; // Disable editing for all guests
    return true;
  };

  // Function to update room settings (admin only)
  const updateRoomSettings = async (newSettings) => {
    if (!isRoomAdmin) return;

    try {
      const response = await fetch(`/api/rooms/${roomId}/settings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ settings: newSettings }),
      });

      if (response.ok) {
        setRoomSettings(newSettings);
        // Broadcast settings update to all users
        if (socket) {
          socket.emit("room-settings-updated", {
            roomId,
            settings: newSettings,
          });
        }
      }
    } catch (error) {
      console.error("Error updating room settings:", error);
    }
  };

  const handleToggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  const handleToggleVideo = () => {
    setIsVideoOff((prev) => !prev);
  };

  const handleToggleChat = () => {
    setIsChatOpen((prev) => !prev);
    // You can add chat panel logic here
    console.log(isChatOpen ? "Chat Closed" : "Chat Opened");
  };

  // User management handlers
  const handleRemoveUser = (userId, userName) => {
    if (!isRoomAdmin) return;

    if (confirm(`Are you sure you want to remove ${userName} from the room?`)) {
      // Emit remove user event via socket
      if (socket) {
        socket.emit("remove-user-from-room", { roomId, userId });
      }
    }
  };

  const getAvatarColor = (userId) => {
    const colors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-yellow-500",
      "bg-indigo-500",
      "bg-red-500",
      "bg-teal-500",
    ];
    return colors[userId % colors.length];
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setIsMenuOpen(false); // Close menu when category is selected
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseInt(e.target.value);
    setVolume(newVolume);

    // Try multiple approaches to control volume
    if (iframeRef.current) {
      const iframe = iframeRef.current;

      // Method 1: YouTube API postMessage
      try {
        const message = {
          event: "command",
          func: "setVolume",
          args: [newVolume],
        };
        iframe.contentWindow?.postMessage(
          JSON.stringify(message),
          "https://www.youtube.com"
        );
      } catch (error) {
        console.log("PostMessage method failed:", error);
      }

      // Method 2: Direct player control if available
      if (player && typeof player.setVolume === "function") {
        try {
          player.setVolume(newVolume);
        } catch (error) {
          console.log("Direct player control failed:", error);
        }
      }
    }

    // Method 3: Audio context approach (fallback)
    try {
      const audioElements = document.querySelectorAll("audio, video");
      audioElements.forEach((element) => {
        if (element.volume !== undefined) {
          element.volume = newVolume / 100;
        }
      });
    } catch (error) {
      console.log("Audio element control failed:", error);
    }
  };

  // Load YouTube Player API
  useEffect(() => {
    // Add YouTube Player API script
    if (!window.YT) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.body.appendChild(script);

      window.onYouTubeIframeAPIReady = () => {
        console.log("YouTube API Ready");
      };
    }
  }, []);

  // Initialize player when category changes
  useEffect(() => {
    if (window.YT && musicCategories[selectedCategory].embedId) {
      // Small delay to ensure iframe is rendered
      setTimeout(() => {
        try {
          new window.YT.Player(iframeRef.current, {
            events: {
              onReady: (event) => {
                event.target.setVolume(volume);
                setPlayer(event.target);
              },
            },
          });
        } catch (error) {
          console.log("YouTube Player initialization failed:", error);
        }
      }, 1000);
    }
  }, [selectedCategory, volume]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // Show loading screen while Clerk is loading
  if (!isLoaded) {
    // Remove DOM check for videos container here
    return (
      <>
        <div className="three-body-wrapper">
          <div className="three-body">
            <div className="three-body__dot"></div>
            <div className="three-body__dot"></div>
            <div className="three-body__dot"></div>
          </div>
          <p className="text-black font-semibold text-lg">Loading room...</p>
        </div>
      </>
    );
  }



  // Show main content when Clerk is loaded
  return (
    <div className="flex flex-col h-full">
      {/* Video Player */}
      <div className="flex-grow">
        <div className="relative w-full h-full">
          <div className="absolute inset-0">
            <iframe
              ref={iframeRef}
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${musicCategories[selectedCategory].embedId}?enablejsapi=1`}
              frameBorder="0"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 bg-gray-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={handleVolumeChange}
              className="text-white hover:text-gray-400"
            >
              Volume
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={handleVolumeChange}
              className="mx-2"
            />
          </div>
        </div>
      </div>
    </div>
  );
}




























export default function Mb_buttonfunction() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const timerRef = useRef(null);

  // Auto-collapse after 10 seconds of inactivity
  useEffect(() => {
    if (isOpen) {
      // Clear existing timer
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      // Start new timer
      timerRef.current = setTimeout(() => {
        setIsAnimated(false);
        setTimeout(() => {
          setIsOpen(false);
        }, 500); // Wait for animation to complete
      }, 100000); // 100 seconds
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isOpen]);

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


  const viewmoreButton = () => {
    <div className="absolute bottom-8 left-8 z-20 hidden md:block lg:block">
      {/* Three Dots Button */}
      <button onClick={toggleMenu} style={{ pointerEvents: "auto" }}>
        {/* <img src="/view-more.png" alt="view more" className="w-12 h-12" /> */}
      </button>

      {/* Dropdown Menu */}
      {isMenuOpen && (
        <div className="absolute bottom-20 left-0 w-72 bg-black bg-opacity-90 backdrop-blur-xl rounded-3xl p-6 border border-gray-400 border-opacity-50 shadow-2xl">
          {/* Categories Section */}
          <div className="mb-6">
            <h3 className="text-white font-semibold mb-4 text-sm">Category</h3>
            <div className="overflow-x-auto custom-scroll">
              <div
                className="flex space-x-2 pb-2"
                style={{ minWidth: "max-content" }}
              >
                {Object.entries(musicCategories).map(([key, category]) => (
                  <button
                    key={key}
                    onClick={() => handleCategoryChange(key)}
                    className={`px-4 py-3 mb-2 rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap ${
                      selectedCategory === key
                        ? "bg-white bg-opacity-80 text-black shadow-md"
                        : "bg-gray-700 bg-opacity-70 text-white hover:bg-gray-600 hover:bg-opacity-80"
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sound SVG Scroller Section */}
          <div>
            <h3 className="text-white font-semibold mb-2 text-sm">Sound</h3>
            <div className="flex items-center space-x-3 w-full">
              {/* Volume Icon */}
              <img
                src="/volume.png"
                alt="Volume"
                className="w-6 h-6 object-contain"
              />

              {/* Slider */}
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={handleVolumeChange}
                className="flex-1 h-2 appearance-none cursor-pointer rounded-full bg-transparent custom-slider align-middle"
                style={{
                  "--progress": `${volume}%`,
                  "--track-color": darkMode ? "#38bdf8" : "#2563eb",
                }}
              />

              <span className="text-white text-sm font-bold min-w-[35px] bg-gray-700 bg-opacity-70 px-2 py-1 rounded">
                {volume}%
              </span>
            </div>

            {/* Alternative: System Volume Reminder */}
            <div className="mt-3 flex items-center justify-center">
              <span className="text-gray-400 text-xs">
                Tip: Use your device&apos;s volume controls for immediate effect
              </span>
            </div>
          </div>

          {/* Admin Controls Section */}
          {isRoomAdmin && (
            <div className="mt-6 pt-6 border-t border-gray-600">
              <h3 className="text-white font-semibold mb-4 text-sm">
                🛡️ Admin Controls
              </h3>

              <div className="space-y-3">
                {/* Guest Login Message */}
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
      )}
    </div>;

  };

  return (
    <>
      <div className="relative lg:hidden md:hidden">
        {/* Main Button */}
        <button
          className={`absolute px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold left-[5vw] top-[18vh] rounded-full shadow-xl hover:shadow-2xl active:scale-95 transition-all duration-300 z-10 border border-white/20 backdrop-blur-sm `}
          onClick={handleMainButtonClick}
        >
          <div className="flex items-center gap-2">
            <span>{isOpen ? "✕" : "☰"}</span>
          </div>
        </button>

        {/* Show the rest of the buttons only if isOpen is true */}
        {isOpen && (
          <>
            {/* Notes Button */}
            <button
              className={`absolute px-6 py-3 bg-transparent backdrop-blur-md border border-rose-200/50 text-rose-600 font-medium rounded-full shadow-lg hover:shadow-xl hover:bg-rose-50/80 hover:border-rose-300/50 hover:-translate-y-0.5 active:scale-95 transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isAnimated
                  ? "left-[12vw] top-[8vh]  opacity-100 translate-y-0 scale-100"
                  : "left-[5vw] top-[18vh] opacity-0 -translate-y-1 scale-95"
              }`}
              style={{
                transitionDelay: isAnimated ? "150ms" : "0ms",
              }}
              title="Notes"
              aria-label="Notes"
            >
              <div className="flex items-center gap-2">
                <img src="/icons8-note.png" alt="Notes" className="w-6 h-6" />
              </div>
            </button>

            {/* View More Button */}
            <button
              className={`absolute px-6 py-3 bg-transparent backdrop-blur-md border border-blue-200/50 text-blue-600 font-medium rounded-full shadow-lg hover:shadow-xl hover:bg-blue-50/80 hover:border-blue-300/50 hover:-translate-y-0.5 active:scale-95 transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isAnimated
                  ? "left-[20vw] top-[18vh] opacity-100 translate-x-0 scale-100"
                  : "left-[5vw] top-[18vh] opacity-0 -translate-x-1 scale-95"
              }`}
              style={{
                transitionDelay: isAnimated ? "300ms" : "0ms",
              }}
              title="View More"
              aria-label="View More"
              onClick={viewmoreButton}
            >
              <div className="flex items-center gap-2">
                <img src="/view-more.png" alt="view more" className="w-6 h-6" />
              </div>
            </button>

            {/* Room Members info Button */}
            <button
              className={`absolute px-6 py-3 bg-transparent backdrop-blur-md border border-amber-200/50 text-amber-600 font-medium rounded-full shadow-lg hover:shadow-xl hover:bg-amber-50/80 hover:border-amber-300/50 hover:-translate-y-0.5 active:scale-95 transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isAnimated
                  ? "left-[12vw] top-[28vh] opacity-100 translate-y-0 scale-100"
                  : "left-[5vw] top-[18vh] opacity-0 translate-y-1 scale-95"
              }`}
              style={{
                transitionDelay: isAnimated ? "450ms" : "0ms",
              }}
              title="Room Member Info"
              aria-label="Room Member Info"
              onClick={viewmoreButton}
            >
              <div className="flex items-center gap-2">
                <span>⚙️</span>
              </div>
            </button>
          </>
        )}
      </div>
    </>
  );
}
