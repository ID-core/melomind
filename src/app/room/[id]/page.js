/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import io from "socket.io-client";
import { useUser } from "@clerk/nextjs";
import BaseController from "../../../components/BaseController";
import ChatApp from "../../../components/ChatApp";
import Mb_buttonfunction from "../../../components/Mb_buttonfunction";
import { ToastContainer, toast } from "react-toastify";
import { getApiUrl } from "../../../lib/apiClient";

const musicCategories = {
  rain: {
    name: "Rain",
    url: "https://youtu.be/l-2hOKIrIyI?si=vxTgJy5aC6UR4ESs",
    embedId: "l-2hOKIrIyI",
    image:
      "https://i.pinimg.com/originals/c2/44/5d/c2445dd759cf52be7e37d294c62d730e.gif",
  },
  whiteNoise: {
    name: "White Noise",
    url: "https://youtu.be/yLOM8R6lbzg?si=XZlh9B0jTqtLxCZy",
    embedId: "yLOM8R6lbzg",
    image:
      "https://windowscustomization.com/wp-content/uploads/2018/12/Galaxy-4K.gif",
  },
  environment: {
    name: "Environment Voices",
    url: "https://youtu.be/SgEQrUIKJ6Y?si=aAy7ORBo4gMyLNXP",
    embedId: "SgEQrUIKJ6Y",
    image:
      "https://static.vecteezy.com/system/resources/thumbnails/054/836/286/small/tranquil-waters-with-fog-tree-and-rocky-outcrop-in-serene-landscape-photo.jpeg",
  },
  miracle: {
    name: "Miracle",
    url: "https://youtu.be/tqcgVzrnug0?si=MsjOivHAPZZtieOI",
    embedId: "tqcgVzrnug0",
    image:
      "https://i.pinimg.com/originals/45/90/67/4590676926a11158e2bb5b087d881f34.gif",
  },
  focused: {
    name: "Focused",
    url: "https://www.youtube.com/live/DtYrxTp_1fA?si=G28lp1UCf031z0EH",
    embedId: "DtYrxTp_1fA",
    image:
      "https://i.pinimg.com/originals/1a/38/7a/1a387ae484a7f06264e89df27ecc175e.gif",
  },
  calm: {
    name: "Calm",
    url: "https://youtu.be/f-i_nJLG2Is?si=SsFrS2Qq-_ketxzp",
    embedId: "f-i_nJLG2Is",
    image:
      "https://i.pinimg.com/originals/08/e5/97/08e597e1addb5f2aab9ae3ac4820b285.gif",
  },
  healing: {
    name: "Healing",
    url: "https://youtu.be/WPni755-Krg?si=b_qML49hHGiuUnda",
    embedId: "WPni755-Krg",
    image:
      "https://scitechdaily.com/images/Abstract-Nanocrystal-Lattice-Concept.gif",
  },
  august: {
    name: "August",
    url: "https://www.youtube.com/live/xDLDiUjrk5g?si=QdNjchMuTSLVvBKc",
    embedId: "xDLDiUjrk5g",
    image:
      "https://lumiere-a.akamaihd.net/v1/images/olaf-hugging-snowgies_eefd1aa9.gif",
  },
};

const Page = () => {
  const router = useRouter();
  const params = useParams();
  const roomId = params.id;
  const { user: clerkUser, isLoaded } = useUser(); // Clerk authentication

  const [selectedCategory, setSelectedCategory] = useState("rain");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuCloseTimer = useRef(null);
  const handleMenuMouseLeave = () => {
    if (menuCloseTimer.current) clearTimeout(menuCloseTimer.current);
    menuCloseTimer.current = setTimeout(() => setIsMenuOpen(false), 3000);
  };
  const handleMenuMouseEnter = () => {
    if (menuCloseTimer.current) clearTimeout(menuCloseTimer.current);
  };
  const [volume, setVolume] = useState(50);
  const [player, setPlayer] = useState(null);
  const [socket, setSocket] = useState(null);
  const [roomUsers, setRoomUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [googleDocLink, setGoogleDocLink] = useState(null);
  const [notesContent, setNotesContent] = useState("");
  const [confirmationTimer, setConfirmationTimer] = useState(null);

  const [showDialog, setShowDialog] = useState(false);
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  const [showConfirmationFor, setShowConfirmationFor] = useState(null);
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
  const userListCloseTimer = useRef(null);
  const handleUserListMouseLeave = () => {
    if (userListCloseTimer.current) clearTimeout(userListCloseTimer.current);
    userListCloseTimer.current = setTimeout(
      () => setIsUserListOpen(false),
      3000
    );
  };
  const handleUserListMouseEnter = () => {
    if (userListCloseTimer.current) clearTimeout(userListCloseTimer.current);
  };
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
    const SOCKET_SERVER_URL =
      process.env.NEXT_PUBLIC_SOCKET_SERVER_URL ||
      (typeof window !== "undefined" && window.location.hostname !== "localhost"
        ? "https://melomind-delta.vercel.app/"
        : "http://localhost:3000");
    const newSocket = io(SOCKET_SERVER_URL, {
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
        const response = await fetch(getApiUrl(`/api/keep-notes/${roomId}`));
        if (response.ok) {
          const data = await response.json();
          // Only set notes if file exists and not deleted
          if (data && !data.deleted) {
            setNotesContent(data.content || "");
            setGoogleDocLink(data.googleDocLink || "");
          } else {
            setNotesContent(""); // File deleted, show empty notes
            setGoogleDocLink("");
          }
        } else {
          setNotesContent(""); // File deleted or not found
          setGoogleDocLink("");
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
          const response = await fetch(getApiUrl(`/api/keep-notes/${roomId}`), {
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
          // toast.info("You have been removed from the room by the admin.", {
          //   position: "top-right",
          //   autoClose: 2000,
          //   hideProgressBar: false,
          //   closeOnClick: true,
          //   pauseOnHover: true,
          //   draggable: true,
          //   progress: undefined,
          //   theme: "light",
          //   transition: "Bounce",
          // });
          setTimeout(() => {
            router.push("/");
          }, 2000);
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
  }, [socket, roomId, router]);

  // Function to fetch notes content
  const fetchNotesContent = useCallback(async () => {
    setIsLoadingNotes(true);
    try {
      const response = await fetch(getApiUrl(`/api/keep-notes/${roomId}`));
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

  const confirmRemoveUser = (userId) => {
    setShowDialog(false);

    if (socket) {
      socket.emit("remove-user-from-room", { roomId, userId });
    }
    if (confirmationTimer) {
      clearTimeout(confirmationTimer);
      setConfirmationTimer(null);
    }
    setShowConfirmationFor(null);
  };

  const cancelRemoveUser = () => {
    // Clear the timer since user clicked Cancel
    if (confirmationTimer) {
      clearTimeout(confirmationTimer);
      setConfirmationTimer(null);
    }
    setShowConfirmationFor(null);
  };

  // User management handlers
  const handleRemoveUser = (userId, userName) => {
    if (!isRoomAdmin) return;
    setShowConfirmationFor(userId);

    // Clear any existing timer
    if (confirmationTimer) {
      clearTimeout(confirmationTimer);
    }

    // Set new timer for auto-hide after 1.5 seconds
    const timer = setTimeout(() => {
      setShowConfirmationFor(null);
      setConfirmationTimer(null);
    }, 1700);

    setConfirmationTimer(timer);

    // Toggle the confirmation dialog for this specific user
    setShowConfirmationFor(showConfirmationFor === userId ? null : userId);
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
        </div>
      </>
    );
  }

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
      <div className="min-h-screen relative overflow-hidden">
        {/* Full Screen Image + Audio Player */}
        <div className="w-full h-screen relative">
          <div className="w-full h-full relative group overflow-hidden">
            {/* Fix: Use <img> for external images not configured in next.config.js */}
            <img
              src={musicCategories[selectedCategory].image}
              alt={musicCategories[selectedCategory].name}
              className="w-full h-full object-cover absolute top-0 left-0"
              style={{
                pointerEvents: "none",
                border: "none",
                outline: "none",
                zIndex: 0,
              }}
            />
            {/* Play YouTube audio only (hidden video) */}
            <iframe
              ref={iframeRef}
              id="youtube-audio"
              width="1"
              height="1"
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: "1px",
                height: "1px",
                opacity: 0,
                pointerEvents: "none",
                zIndex: 1,
                border: "none",
              }}
              src={`https://www.youtube.com/embed/${
                musicCategories[selectedCategory].embedId
              }?autoplay=1&mute=0&loop=1&playlist=${
                musicCategories[selectedCategory].embedId
              }&controls=0&showinfo=0&rel=0&iv_load_policy=3&modestbranding=1&disablekb=1&fs=0&cc_load_policy=0&playsinline=1&enablejsapi=1&widget_referrer=domain&start=0&origin=${
                typeof window !== "undefined" ? window.location.origin : ""
              }`}
              title="Ambient Audio"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>

            {/* Complete overlay to prevent any interaction with video */}
            <div
              className="absolute inset-0 w-full h-full z-10"
              style={{
                background: "transparent",
                pointerEvents: "none",
                cursor: "default",
              }}
            ></div>

            {/* Video Containers */}
            <div
              id="videos-container"
              className="absolute bottom-32 left-0 right-0 flex flex-wrap justify-center gap-4 px-8"
              style={{ pointerEvents: "auto" }}
            >
              {/* Video elements will be dynamically added here */}
            </div>

            <Mb_buttonfunction
              // Notes related props
              isNotesOpen={isNotesOpen}
              setIsNotesOpen={setIsNotesOpen}
              notesContent={notesContent}
              setNotesContent={setNotesContent}
              isLoadingNotes={isLoadingNotes}
              isSaving={isSaving}
              currentlyEditing={currentlyEditing}
              canEditNotes={canEditNotes}
              handleNotesEditingStart={handleNotesEditingStart}
              handleNotesEditingStop={handleNotesEditingStop}
              googleDocLink={googleDocLink}
              roomId={roomId}
              socket={socket}
              // Room users related props
              roomUsers={roomUsers}
              isUserListOpen={isUserListOpen}
              setIsUserListOpen={setIsUserListOpen}
              roomCode={roomCode}
              roomPassword={roomPassword}
              currentUser={currentUser}
              roomAdminId={roomAdminId}
              effectiveAdminId={effectiveAdminId}
              handleRemoveUser={handleRemoveUser}
              getInitials={getInitials}
              getAvatarColor={getAvatarColor}
              // Settings related props
              isRoomAdmin={isRoomAdmin}
              roomSettings={roomSettings}
              updateRoomSettings={updateRoomSettings}
              toggleMenu={toggleMenu}
              isMenuOpen={isMenuOpen}
              musicCategories={musicCategories}
              selectedCategory={selectedCategory}
              handleCategoryChange={handleCategoryChange}
              volume={volume}
              handleVolumeChange={handleVolumeChange}
              darkMode={darkMode}
            />

            {/* Top Left - Notes Button */}
            <div className="hidden md:block lg:block absolute top-8 left-8 z-20">
              <button onClick={() => setIsNotesOpen(!isNotesOpen)}>
                <img
                  src="/icons8-note.png"
                  alt="Notes"
                  className="w-12 h-12 cursor-pointer"
                />
              </button>

              {/* Notes Panel */}
              {isNotesOpen && (
                <div className="absolute top-16 left-0 w-96 min-h-[520px] bg-black bg-opacity-90 backdrop-blur-xl rounded-3xl p-6 border border-gray-400 border-opacity-50 shadow-2xl dark:bg-gray-900 dark:bg-opacity-90">
                  {/* Notes Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl cursor-text font-bold text-white mb-2 dark:text-gray-200">
                        {" "}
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
                      className="text-gray-400 cursor-pointer hover:text-white transition-colors ml-4 flex-shrink-0 dark:text-gray-300 dark:hover:text-gray-100"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Notes Editor Container */}
                  <div className="flex flex-col h-80">
                    {/* Editing Lock/Info Banner (show only one) */}
                    {currentlyEditing && currentlyEditing.size > 0
                      ? (() => {
                          // Filter for unique userIds
                          const uniqueEditors = Array.from(
                            currentlyEditing
                          ).filter(
                            (user, idx, arr) =>
                              arr.findIndex((u) => u.userId === user.userId) ===
                              idx
                          );
                          const editorNames = uniqueEditors
                            .map((user) => user.userName)
                            .join(", ");
                          return Array.from(currentlyEditing).some(
                            (user) => user.userId === currentUser?.id) ? (
                            <div className="mb-2 p-2 bg-blue-500 bg-opacity-20 rounded-lg flex-shrink-0 dark:bg-blue-900/30">
                              <p className="text-blue-200 cursor-text text-xs dark:text-blue-300">
                                Currently editing: {editorNames}
                              </p>
                            </div>
                          ) : (
                            <div className="mb-2 p-2 bg-red-600 bg-opacity-90 rounded-lg flex-shrink-0 animate-pulse text-center">
                              <span className="text-white cursor-text text-xs font-semibold">
                                This page is already being edited by {editorNames}. To avoid conflict, come back
                                later.
                              </span>
                            </div>
                          );
                        })()
                      : null}

                    {/* Access Control Message */}
                    {currentUser?.isGuest && (
                      <div
                        className="mb-2 p-2 bg-blue-500 bg-opacity-20 rounded-lg border border-blue-400 border-opacity-30 flex-shrink-0 dark:bg-blue-900/30 dark:border-blue-700"
                        style={{ maxWidth: 340 }}
                      >
                        <div className="text-center">
                          <p className="text-blue-200 cursor-text text-sm font-medium mb-1 dark:text-blue-300">
                            🔒 Want to edit notes? Please login first!
                          </p>
                          <p className="text-blue-300 cursor-text text-xs mb-2 dark:text-blue-400">
                            Guest users can view notes but need to sign in to
                            make edits
                          </p>
                          <button
                            onClick={() => (window.location.href = "/")}
                            className="px-3 py-1 cursor-pointer bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-lg transition-colors duration-200 dark:bg-blue-700 dark:hover:bg-blue-600"
                          >
                            Go to Login
                          </button>
                        </div>
                      </div>
                    )}

                    {/* View-Only Mode Message for all users */}
                    {!currentUser?.isGuest && roomSettings.isViewOnlyMode && (
                      <div className="mb-2 p-2 bg-yellow-500 bg-opacity-20 rounded-lg flex-shrink-0 dark:bg-yellow-900/30">
                        <p className="text-yellow-200 text-xs text-center dark:text-yellow-300">
                          This room is in view-only mode
                        </p>
                      </div>
                    )}

                    {/* Text Editor - Takes remaining space */}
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
                            // Only allow editing if this user is the only editor or no one is editing
                            if (
                              currentlyEditing &&
                              currentlyEditing.size > 0 &&
                              !Array.from(currentlyEditing).some(
                                (user) => user.userId === currentUser?.id
                              )
                            ) {
                              // Do not allow focus
                              e.target.blur();
                              return;
                            }

                            // CRITICAL FIX: Update local state immediately AND emit socket event
                            if (socket && currentUser && roomId) {
                              // First, update local state for immediate UI update
                              setCurrentlyEditing((prev) => {
                                const newSet = new Set(prev);
                                newSet.add({
                                  userId: currentUser.id,
                                  userName: currentUser.name,
                                });
                                return newSet;
                              });

                              // Then emit socket event for other users
                              socket.emit("user-editing-notes", {
                                roomId,
                                userId: currentUser.id,
                                userName: currentUser.name,
                                isEditing: true,
                              });
                            }
                            if (typeof handleNotesEditingStart === "function")
                              handleNotesEditingStart(e);
                          }}
                          onBlur={(e) => {
                            if (socket && currentUser && roomId) {
                              // First, update local state for immediate UI update
                              setCurrentlyEditing((prev) => {
                                const newSet = new Set(prev);
                                // Remove user from editing set
                                newSet.forEach((user) => {
                                  if (user.userId === currentUser.id) {
                                    newSet.delete(user);
                                  }
                                });
                                return newSet;
                              });

                              // Then emit socket event for other users
                              socket.emit("user-editing-notes", {
                                roomId,
                                userId: currentUser.id,
                                userName: currentUser.name,
                                isEditing: false,
                              });
                            }
                            if (typeof handleNotesEditingStop === "function")
                              handleNotesEditingStop(e);
                          }}
                          disabled={
                            !canEditNotes() ||
                            (currentlyEditing &&
                              currentlyEditing.size > 0 &&
                              !Array.from(currentlyEditing).some(
                                (user) => user.userId === currentUser?.id
                              ))
                          }
                          placeholder="Start typing your collaborative notes here"
                          className={`w-full h-full bg-gray-800 bg-opacity-50 text-white p-4 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 resize-none font-mono leading-relaxed ${
                            !canEditNotes() ||
                            (currentlyEditing &&
                              currentlyEditing.size > 0 &&
                              !Array.from(currentlyEditing).some(
                                (user) => user.userId === currentUser?.id
                              ))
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

                  {/* Footer with Google Drive link and status */}
                  <div className="border-t border-gray-600 pt-4 ">
                    <div className="flex justify-between items-center">
                      <div className="text-xs text-gray-400">
                        <div className="flex items-center space-x-1">
                          <span className="cursor-text">📄</span>
                          <span className="cursor-text">
                            Auto-synced to Google Drive
                          </span>
                        </div>
                      </div>
                      {googleDocLink ? (
                        <div className="flex flex-col items-center w-full max-w-[220px] mx-auto">
                          <button
                            className="text-xs bg-green-600 cursor-pointer hover:bg-green-700 text-white px-3 py-1 rounded transition-colors"
                            style={{ pointerEvents: "auto", minWidth: "120px" }}
                            onClick={async () => {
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
                                await new Promise((resolve) => setTimeout(resolve, 800));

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
                          >
                            <span>Open in Drive</span>
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center w-full max-w-[220px] mx-auto">
                          <span className="text-xs text-red-500 mt-2">Google Drive link not available. Please check your server logs and environment variables.</span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-2 cursor-text">
                      - Changes are automatically saved and synced with all room members
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Left Menu - Three Dots */}
            <div className="absolute bottom-8 left-8 z-20 hidden md:block lg:block">
              {/* Three Dots Button */}
              <button onClick={toggleMenu} style={{ pointerEvents: "auto" }}>
                <img
                  src="/view-more.png"
                  alt="view more"
                  className="w-12 h-12 cursor-pointer"
                />
              </button>

              {/* Dropdown Menu */}
              {isMenuOpen && (
                <div
                  className="absolute bottom-20 left-0 w-72 bg-black bg-opacity-90 backdrop-blur-xl rounded-3xl p-6 border border-gray-400 border-opacity-50 shadow-2xl"
                  onPointerLeave={handleMenuMouseLeave}
                  onPointerEnter={handleMenuMouseEnter}
                >
                  {/* Categories Section */}
                  <div className="mb-6">
                    <h3 className="text-white font-semibold mb-4 text-sm cursor-text">
                      Category
                    </h3>
                    <div className="overflow-x-auto custom-scroll">
                      <div
                        className="flex space-x-2 pb-2"
                        style={{ minWidth: "max-content" }}
                      >
                        {Object.entries(musicCategories).map(
                          ([key, category]) => (
                            <button
                              key={key}
                              onClick={() => handleCategoryChange(key)}
                              className={`px-4 py-3 mb-2 rounded-xl text-sm font-medium transition-all cursor-pointer duration-300 whitespace-nowrap ${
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

                  {/* Sound SVG Scroller Section */}
                  <div>
                    <h3 className="text-white font-semibold mb-2 text-sm">
                      Sound
                    </h3>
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
                        Tip: Use your device&apos;s volume controls for
                        immediate effect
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
                          <span className="text-gray-300 text-sm">
                            Guest editing
                          </span>
                          <span className="text-gray-400 text-xs px-2 py-1 bg-gray-700 rounded">
                            Login required
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Right - User Profiles */}
            <div className="hidden md:block lg:block absolute bottom-8 right-8 z-20">
              <div className="text-center">
                {/* User Circles Row - Clickable */}
                <div
                  className="flex items-center justify-center mb-2 cursor-pointer"
                  onClick={() => setIsUserListOpen(!isUserListOpen)}
                  style={{ pointerEvents: "auto" }}
                >
                  {/* Display up to 3 users */}
                  {displayUsers.map((user, index) => (
                    <div
                      key={user.id}
                      className="relative"
                      style={{
                        marginLeft: index > 0 ? "-20px" : "0",
                        zIndex: displayUsers.length - index,
                      }}
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 shadow-lg transition-all duration-200 hover:scale-110 ${
                          Array.from(currentlyEditing).some(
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
                    </div>
                  ))}

                  {/* Show +n more if there are more than 3 users */}
                  {remainingUsers > 0 && (
                    <div
                      className="relative"
                      style={{ marginLeft: "-10px", zIndex: 0 }}
                    >
                      <div className="w-10 h-10 rounded-full bg-gray-600 border-white border-2 flex items-center justify-center text-white text-xs font-bold shadow-lg hover:scale-110 transition-all duration-200">
                        +{remainingUsers}
                      </div>
                    </div>
                  )}
                </div>

                {/* Online Status */}
                <div className="flex items-center justify-center space-x-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-white text-sm font-medium">
                    {roomUsers.length} online
                  </span>
                </div>

                {/* User List Panel */}
                {isUserListOpen && (
                  <div
                    className="absolute bottom-16 right-0 w-80 bg-black bg-opacity-90 backdrop-blur-xl rounded-3xl border border-gray-400 border-opacity-50 shadow-2xl"
                    onPointerLeave={handleUserListMouseLeave}
                    onPointerEnter={handleUserListMouseEnter}
                  >
                    {/* Header with Room Code */}
                    <div className="flex flex-col p-4 border-b border-gray-600">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-white font-semibold text-lg cursor-text">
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
                        <span className="text-xs text-gray-400">
                          Room Code:
                        </span>
                        <span className="font-mono text-xs bg-gray-800 px-2 py-1 rounded text-yellow-300 select-all">
                          {roomCode || "..."}
                        </span>
                      </div>

                      {roomPassword && (
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs text-gray-400">
                            Room Password:
                          </span>
                          <span className="font-mono text-xs bg-gray-800 px-2 py-1 rounded text-red-300 select-all">
                            {String(currentUser?.id) === String(roomAdminId)
                              ? roomPassword
                              : "****"}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* User List */}
                    <div className="p-4">
                      <div
                        className="space-y-3 overflow-y-auto"
                        style={{ maxHeight: "27vh" }}
                      >
                        {roomUsers.map((user) => (
                          <div key={user.id} className="relative">
                            <div className="flex items-center justify-between p-3 bg-gray-800 bg-opacity-50 rounded-lg hover:bg-opacity-70 transition-all duration-200">
                              {/* Avatar and Name */}
                              <div className="flex items-center space-x-3">
                                <div
                                  className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 ${
                                    Array.from(currentlyEditing).some(
                                      (editor) => editor.userId === user.id
                                    )
                                      ? "border-blue-400 ring-2 ring-blue-400 ring-opacity-50"
                                      : "border-white/60"
                                  } ${
                                    user.isGuest
                                      ? "bg-gray-600"
                                      : getAvatarColor(user.id)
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
                                    String(user.id) ===
                                      String(effectiveAdminId) ? (
                                      <span className="text-yellow-300 text-xs bg-yellow-600 bg-opacity-50 px-2 py-1 rounded-full font-bold border border-yellow-400">
                                        👑 Admin
                                      </span>
                                    ) : null}
                                  </div>
                                </div>
                              </div>

                              {/* Remove Button: Always show, but only clickable for true admin (not self) */}
                              <button
                                onClick={() => {
                                  if (
                                    String(currentUser?.id) ===
                                      String(roomAdminId) &&
                                    user.id !== currentUser?.id
                                  ) {
                                    handleRemoveUser(user.id, user.name);
                                  }
                                }}
                                disabled={
                                  !(
                                    String(currentUser?.id) ===
                                      String(roomAdminId) &&
                                    user.id !== currentUser?.id
                                  )
                                }
                                className={`p-2 rounded-full transition-colors ${
                                  String(currentUser?.id) ===
                                    String(roomAdminId) &&
                                  user.id !== currentUser?.id
                                    ? "text-red-400 hover:text-red-300 hover:bg-red-500 hover:bg-opacity-20 cursor-pointer"
                                    : "text-gray-600 cursor-not-allowed opacity-50"
                                }`}
                                title={
                                  String(currentUser?.id) !==
                                  String(roomAdminId)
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

                            {/* Confirmation Box - Positioned below the user item */}
                            {showConfirmationFor === user.id && (
                              <div className="absolute top-full left-0 right-0 mt-2 z-10 ">
                                <div className="px-1 pt-2 pb-1 bg-red-500 bg-opacity-90 border border-red-400 rounded-lg shadow-lg backdrop-blur-sm">
                                  <div className="flex items-start space-x-3">
                                    {/* White checkmark icon */}
                                    <div className="flex-shrink-0 w-6 h-6 bg-white rounded-full flex items-center justify-center mt-0.5">
                                      <svg
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="3"
                                        className="text-red-700"
                                      >
                                        <polyline points="20,6 9,17 4,12"></polyline>
                                      </svg>
                                    </div>

                                    <div className="flex-1">
                                      <p className="text-white text-xs cursor-text font-base mb-3">
                                        Are you sure you want to remove{" "}
                                        <span className="font-semibold">
                                          {user.name}
                                        </span>{" "}
                                        from the room?
                                      </p>
                                      <div className="flex mx-auto justify-center gap-2">
                                        <button
                                          onClick={() =>
                                            confirmRemoveUser(user.id)
                                          }
                                          className="px-3 cursor-pointer py-1 bg-red-600 hover:bg-red-800 text-white text-xs rounded-md font-medium transition-colors duration-200"
                                        >
                                          Remove
                                        </button>
                                        <button
                                          onClick={cancelRemoveUser}
                                          className="px-3 cursor-pointer py-1 bg-gray-600 hover:bg-gray-700 text-white text-xs rounded-md font-medium transition-colors duration-200"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    </div>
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
              </div>
            </div>

            {/* Chat Sidebar */}
            <div
              className={`fixed top-0 right-0 h-[83%] md:h-[95%] sm:h-[86%] lg:h-full z-40 shadow-2xl transition-transform duration-500 ease-in-out ${
                isChatOpen ? "translate-x-0" : "translate-x-full"
              }`}
              style={{ width: "19.5vw", minWidth: 260, maxWidth: 400 }}
            >
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  {/* ChatApp component */}
                  <ChatApp
                    isVisible={isChatOpen}
                    onUnreadCountChange={setUnreadMessageCount}
                    currentUser={currentUser}
                    roomId={roomId}
                    onBack={() => setIsChatOpen(false)}
                  />
                </div>
              </div>
            </div>

            {/* Main Content Slide Animation - background and main content slide, BaseController stays centered */}
            <div
              className={`relative transition-transform duration-500 ease-in-out ${
                isChatOpen ? "-translate-x-[19.5vw]" : ""
              }`}
              style={{ willChange: "transform" }}
            >
              {/* Background image/layer and all main content except BaseController */}
              <div
                className="absolute inset-0 -z-10 bg-cover bg-center"
                style={{ backgroundImage: "url('/your-bg-image-path.jpg')" }}
              />
              {/* ...existing main content (children, overlays, etc.)... */}
            </div>

            {/* Bottom Center - Base Controller (always centered, never slides) */}
            <BaseController
              onToggleChat={handleToggleChat}
              unreadMessageCount={unreadMessageCount}
            />
          </div>
          ) : (
          <div className="flex items-center justify-center w-full h-full bg-black">
            <div className="text-center">
              <p className="text-white text-2xl mb-4">
                Please add a YouTube link for{" "}
                {musicCategories[selectedCategory].name}
              </p>
              <div className="text-6xl mb-4">🎵</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Page;
