/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import io from "socket.io-client";
import { useUser } from "@clerk/nextjs";
import BaseController from "../../../components/BaseController";
import webRTCManager from "../../../utils/webrtc";
import ChatApp from "../../../components/ChatApp";


const musicCategories = {
  rain: {
    name: "Rain",
    url: "https://youtu.be/l-2hOKIrIyI?si=vxTgJy5aC6UR4ESs",
    embedId: "l-2hOKIrIyI",
  },
  whiteNoise: {
    name: "White Noise",
    url: "https://youtu.be/yLOM8R6lbzg?si=XZlh9B0jTqtLxCZy",
    embedId: "yLOM8R6lbzg",
  },
  environment: {
    name: "Environment Voices",
    url: "https://youtu.be/SgEQrUIKJ6Y?si=aAy7ORBo4gMyLNXP",
    embedId: "SgEQrUIKJ6Y",
  },
  miracle: {
    name: "Miracle",
    url: "https://youtu.be/tqcgVzrnug0?si=MsjOivHAPZZtieOI",
    embedId: "tqcgVzrnug0",
  },
  focused: {
    name: "Focused",
    url: "https://www.youtube.com/live/DtYrxTp_1fA?si=G28lp1UCf031z0EH",
    embedId: "DtYrxTp_1fA",
  },
  calm: {
    name: "Calm",
    url: "https://youtu.be/f-i_nJLG2Is?si=SsFrS2Qq-_ketxzp",
    embedId: "f-i_nJLG2Is",
  },
  healing: {
    name: "Healing",
    url: "https://youtu.be/yEGv99YVvGs?si=abc123", // Add your healing YouTube link here
    embedId: "yEGv99YVvGs", // Add the video ID here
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
  const [roomCode, setRoomCode] = useState("");
  const [roomPassword, setRoomPassword] = useState("");
  const [roomType, setRoomType] = useState("");
  const [isUserListOpen, setIsUserListOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const iframeRef = useRef(null);

  // Initialize socket connection and join room
  useEffect(() => {
    if (!isLoaded) return; // Wait for Clerk to load

    console.log("Creating new socket connection");
    const newSocket = io('http://localhost:3000', {
      transports: ['polling', 'websocket'],
      upgrade: true,
      rememberUpgrade: false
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
      // Check if videos container exists
      const videosContainer = document.getElementById('videos-container');
      if (videosContainer) {
        console.log("Videos container found");
      } else {
        console.error("Videos container not found");
      }
      // Initialize WebRTC manager
      webRTCManager.init(newSocket, roomId, user.id);
      console.log("WebRTC manager initialized");
      
      // Start video and audio automatically
      try {
        console.log("🎥 Starting user media (video and audio)");
        console.log("👤 User ID:", user.id);
        console.log("🔗 Socket ID:", newSocket.id);
        
        await webRTCManager.getUserMedia();
        
        console.log("✅ User media started successfully");
        console.log("🎬 Local stream:", !!webRTCManager.localStream);
        
        if (webRTCManager.localStream) {
          console.log("🎬 Local stream tracks:", webRTCManager.localStream.getTracks().length);
          webRTCManager.localStream.getTracks().forEach((track, i) => {
            console.log(`🎯 Initial Track ${i}: ${track.kind}, enabled=${track.enabled}, muted=${track.muted}, readyState=${track.readyState}`);
          });
        }
        
        // Update UI state to reflect that video is now on
        setIsVideoOff(false);
        setIsMuted(false);
        console.log("🎮 UI state updated: video=ON, audio=ON");
      } catch (error) {
        console.error("❌ Error starting user media:", error);
        // Keep video off if we can't get media
        setIsVideoOff(true);
        setIsMuted(true);
        console.log("🎮 UI state updated: video=OFF, audio=OFF (due to error)");
      }
      
      // Join the room
      newSocket.emit("join-room", { roomId, user });
      console.log("Emitted join-room:", { roomId, user });
    });

    // Handle connection errors
    newSocket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
      console.error("Error details:", error.message, error.description, error.context);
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
      
      // Create WebRTC connections for new users, but only if we have local stream
      users.forEach(roomUser => {
        console.log(`Checking user ${roomUser.id} against current user ${user.id}`);
        if (roomUser.id !== user.id && !webRTCManager.peerConnections.has(roomUser.id)) {
          console.log(`Creating WebRTC offer for user ${roomUser.id} (from room-users)`);
          // Small delay to ensure local stream is ready
          setTimeout(() => {
            if (webRTCManager.localStream) {
              webRTCManager.createOffer(roomUser.id);
            } else {
              console.log("Local stream not ready, retrying in 1 second");
              setTimeout(() => webRTCManager.createOffer(roomUser.id), 1000);
            }
          }, 500);
        } else {
          console.log(`Skipping WebRTC offer for user ${roomUser.id}`);
          if (roomUser.id === user.id) {
            console.log("User is current user");
          }
          if (webRTCManager.peerConnections.has(roomUser.id)) {
            console.log("WebRTC connection already exists for this user");
          }
        }
      });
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
      
      // Create WebRTC connection for new user (if not ourselves)
      console.log(`Checking user ${joinedUser.id} against current user ${user.id}`);
      if (joinedUser.id !== user.id) {
        console.log(`Creating WebRTC offer for user ${joinedUser.id}`);
        // Small delay to ensure local stream is ready
        setTimeout(() => {
          if (webRTCManager.localStream) {
            webRTCManager.createOffer(joinedUser.id);
          } else {
            console.log("Local stream not ready, retrying in 1 second");
            setTimeout(() => webRTCManager.createOffer(joinedUser.id), 1000);
          }
        }, 500);
      } else {
        console.log(`Skipping WebRTC offer for user ${joinedUser.id} (is current user)`);
      }
    });

    // Listen for user left
    newSocket.on("user-left", (userId) => {
      console.log("Received user-left:", userId);
      setRoomUsers((prev) => prev.filter((u) => u.id !== userId));
      // Clean up WebRTC connection for this user
      webRTCManager.cleanupPeerConnection(userId);
    });

    // Listen for WebRTC events
    newSocket.on("webrtc-offer", (data) => {
      console.log("Received WebRTC offer from socket:", data);
      webRTCManager.handleOffer(data);
    });

    newSocket.on("webrtc-answer", (data) => {
      console.log("Received WebRTC answer from socket:", data);
      webRTCManager.handleAnswer(data);
    });

    newSocket.on("webrtc-ice-candidate", (data) => {
      console.log("Received WebRTC ICE candidate from socket:", data);
      webRTCManager.handleIceCandidate(data);
    });

    newSocket.on("user-mute-status", (data) => {
      console.log("User mute status:", data);
      // Handle remote user mute status if needed
    });

    newSocket.on("user-video-status", (data) => {
      console.log("User video status:", data);
      // Handle remote user video status if needed
      // For example, you might want to update UI to show/hide video elements
    });

    // Cleanup on unmount
    return () => {
      console.log("Cleaning up room page");
      if (roomId && user) {
        console.log("Emitting leave-room event");
        newSocket.emit("leave-room", { roomId, userId: user.id });
      }
      // Clean up WebRTC connections
      console.log("Cleaning up WebRTC connections");
      webRTCManager.cleanup();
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
        console.error(
          "Settings API returned error:",
          response.status,
          response.statusText
        );
        const errorText = await response.text();
        console.error("Error response body:", errorText);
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
          setNotesContent(data.content || "");
          setGoogleDocLink(data.googleDocLink);
        }
      } catch (error) {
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
      if (
        notesContent &&
        notesContent.length > 0 &&
        notesContent !== lastSavedNotes
      ) {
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

  // Video call control handlers
  const handleEndCall = () => {
    if (confirm("Are you sure you want to leave the room?")) {
      window.location.href = "/";
    }
  };

  const handleToggleMute = async () => {
    console.log("Toggling mute");
    console.log("Current WebRTC manager state:", {
      localStream: !!webRTCManager.localStream,
      isMuted: webRTCManager.isMuted,
      peerConnections: webRTCManager.peerConnections.size
    });
    
    // Toggle mute state using WebRTC manager
    const newMuteState = webRTCManager.toggleMute();
    setIsMuted(newMuteState);
    
    // If unmuting, ensure we have audio access
    if (!newMuteState && !webRTCManager.localStream) {
      console.log("Requesting audio access");
      try {
        await webRTCManager.getUserMedia();
        console.log("Audio access granted");
      } catch (error) {
        console.error("Error accessing microphone:", error);
        // Revert mute state if we can't access microphone
        webRTCManager.toggleMute();
        setIsMuted(true);
      }
    }
    
    console.log(newMuteState ? "Muted" : "Unmuted");
  };

  const handleToggleVideo = () => {
    console.log("🎥 Toggling video");
    console.log("🎥 Current WebRTC manager state:", {
      localStream: !!webRTCManager.localStream,
      isVideoOff: webRTCManager.isVideoOff,
      peerConnections: webRTCManager.peerConnections.size
    });
    
    // Use WebRTC manager's simple toggle (enable/disable tracks only, don't stop them)
    const newVideoState = webRTCManager.toggleVideo();
    setIsVideoOff(newVideoState);
    
    console.log(`🎥 Video toggled to: ${newVideoState ? 'Off' : 'On'}`);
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
    // Check if videos container exists
    if (typeof document !== 'undefined') {
      const videosContainer = document.getElementById('videos-container');
      if (videosContainer) {
        console.log("Videos container found in loading screen");
      } else {
        console.error("Videos container not found in loading screen");
      }
    }
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading room...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          border: 2px solid #000;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
        }

        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          border: 2px solid #000;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
        }

        /* Custom Scrollbar Styles */
        .overflow-x-auto::-webkit-scrollbar {
          height: 6px;
        }

        .overflow-x-auto::-webkit-scrollbar-track {
          background: rgba(75, 85, 99, 0.5);
          border-radius: 3px;
        }

        .overflow-x-auto::-webkit-scrollbar-thumb {
          background: rgba(156, 163, 175, 0.8);
          border-radius: 3px;
        }

        .overflow-x-auto::-webkit-scrollbar-thumb:hover {
          background: rgba(156, 163, 175, 1);
        }
      `}</style>

      <div className="min-h-screen relative overflow-hidden">
        {/* Room Info Bar removed as per user request. Info now only in users section. */}
        {/* Full Screen Video Player */}
        <div className="w-full h-screen relative">
          {musicCategories[selectedCategory].embedId ? (
            <div className="w-full h-full relative group overflow-hidden">
              <iframe
                ref={iframeRef}
                id="youtube-player"
                className="w-full h-full object-cover"
                style={{
                  height: "100vh",
                  minHeight: "100vh",
                  pointerEvents: "none",
                  border: "none",
                  outline: "none",
                }}
                src={`https://www.youtube.com/embed/${
                  musicCategories[selectedCategory].embedId
                }?autoplay=1&mute=0&loop=1&playlist=${
                  musicCategories[selectedCategory].embedId
                }&controls=0&showinfo=0&rel=0&iv_load_policy=3&modestbranding=1&disablekb=1&fs=0&cc_load_policy=0&playsinline=1&enablejsapi=1&widget_referrer=domain&start=0&origin=${
                  typeof window !== "undefined" ? window.location.origin : ""
                }`}
                title="Ambient Background"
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

              {/* Top Left - Notes Button */}
              <div className="absolute top-8 left-8 z-20">
                <button
                  onClick={() => setIsNotesOpen(!isNotesOpen)}
                  className="w-12 h-12 bg-black bg-opacity-80 hover:bg-opacity-90 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-300 border-2 border-white border-opacity-60 shadow-xl"
                  style={{ pointerEvents: "auto" }}
                >
                  <div className="text-white text-xl">📝</div>
                </button>

                {/* Notes Panel */}
                {isNotesOpen && (
                  <div className="absolute top-16 left-0 w-96 h-[500px] bg-black bg-opacity-90 backdrop-blur-xl rounded-3xl p-6 border border-gray-400 border-opacity-50 shadow-2xl dark:bg-gray-900 dark:bg-opacity-90">
                    {/* Notes Header */}
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-white mb-2 dark:text-gray-200">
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
                        className="text-gray-400 hover:text-white transition-colors ml-4 flex-shrink-0 dark:text-gray-300 dark:hover:text-gray-100"
                      >
                        ✕
                      </button>
                    </div>

                    {/* Notes Editor Container */}
                    <div className="flex flex-col h-80">
                      {/* Currently Editing Indicator */}
                      {currentlyEditing.size > 0 && (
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
                        <div
                          className="mb-2 p-2 bg-blue-500 bg-opacity-20 rounded-lg border border-blue-400 border-opacity-30 flex-shrink-0 dark:bg-blue-900/30 dark:border-blue-700"
                          style={{ maxWidth: 340 }}
                        >
                          <div className="text-center">
                            <p className="text-blue-200 text-sm font-medium mb-1 dark:text-blue-300">
                              🔒 Want to edit notes? Please login first!
                            </p>
                            <p className="text-blue-300 text-xs mb-2 dark:text-blue-400">
                              Guest users can view notes but need to sign in to
                              make edits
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
                              !canEditNotes()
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
                    <div className="border-t border-gray-600 pt-4">
                      <div className="flex justify-between items-center">
                        <div className="text-xs text-gray-400">
                          <div className="flex items-center space-x-1">
                            <span>📄</span>
                            <span>Auto-synced to Google Drive</span>
                          </div>
                        </div>
                        {googleDocLink && (
                          <a
                            href={googleDocLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-full transition-colors"
                            style={{ pointerEvents: "auto" }}
                          >
                             Open in Drive
                          </a>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                      - Changes are automatically saved and synced with all
                        room members
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Left Menu - Three Dots */}
              <div className="absolute bottom-8 left-8 z-20">
                {/* Three Dots Button */}
                <button
                  onClick={toggleMenu}
                  className="w-7 h-7 bg-black bg-opacity-80 hover:bg-opacity-90 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-300 border-2 border-white border-opacity-60 shadow-xl"
                  style={{ pointerEvents: "auto" }}
                >
                  <div className="flex flex-row space-x-1">
                    <div className="w-1 h-1 bg-white rounded-full shadow-sm"></div>
                    <div className="w-1 h-1 bg-white rounded-full shadow-sm"></div>
                    <div className="w-1 h-1 bg-white rounded-full shadow-sm"></div>
                  </div>
                </button>

                {/* Dropdown Menu */}
                {isMenuOpen && (
                  <div className="absolute bottom-20 left-0 w-72 bg-black bg-opacity-90 backdrop-blur-xl rounded-3xl p-6 border border-gray-400 border-opacity-50 shadow-2xl">
                    {/* Categories Section */}
                    <div className="mb-6">
                      <h3 className="text-white font-semibold mb-4 text-sm">
                        Category &gt;
                      </h3>
                      <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-700">
                        <div
                          className="flex space-x-2 pb-2"
                          style={{ minWidth: "max-content" }}
                        >
                          {Object.entries(musicCategories).map(
                            ([key, category]) => (
                              <button
                                key={key}
                                onClick={() => handleCategoryChange(key)}
                                className={`px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap ${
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
                      <div className="flex items-center space-x-3">
                        <div className="text-white text-lg">🔊</div>
                        <div className="flex-1">
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={volume}
                            onChange={handleVolumeChange}
                            className="w-full h-3 bg-gray-600 bg-opacity-80 rounded-full appearance-none cursor-pointer slider"
                            style={{
                              background: `linear-gradient(to right, #fff 0%, #fff ${volume}%, rgba(100,100,100,0.8) ${volume}%, rgba(100,100,100,0.8) 100%)`,
                              pointerEvents: "auto",
                            }}
                          />
                        </div>
                        <span className="text-white text-sm font-bold min-w-[35px] bg-gray-700 bg-opacity-70 px-2 py-1 rounded">
                          {volume}%
                        </span>
                      </div>

                      {/* Alternative: System Volume Reminder */}
                      <div className="mt-3 flex items-center justify-center">
                        <span className="text-gray-400 text-xs">
                          💡 Tip: Use your device&apos;s volume controls for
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

                          {/* View Only Mode Toggle */}
                          <div className="flex items-center justify-between">
                            <span className="text-gray-300 text-sm">
                              View-only mode
                            </span>
                            <button
                              onClick={() =>
                                updateRoomSettings({
                                  ...roomSettings,
                                  isViewOnlyMode: !roomSettings.isViewOnlyMode,
                                })
                              }
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                roomSettings.isViewOnlyMode
                                  ? "bg-red-600"
                                  : "bg-gray-600"
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  roomSettings.isViewOnlyMode
                                    ? "translate-x-6"
                                    : "translate-x-1"
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Right - User Profiles */}
              <div className="absolute bottom-8 right-8 z-20">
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
                            user.isGuest
                              ? "bg-gray-600"
                              : getAvatarColor(user.id)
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
                    <div className="absolute bottom-16 right-0 w-80 bg-black bg-opacity-90 backdrop-blur-xl rounded-3xl border border-gray-400 border-opacity-50 shadow-2xl">
                      {/* Header with Room Code */}
                      <div className="flex flex-col p-4 border-b border-gray-600">
                        <div className="flex justify-between items-center mb-2">
                          <h3 className="text-white font-semibold text-lg">
                            Room Members
                          </h3>
                          <button
                            onClick={() => setIsUserListOpen(false)}
                            className="text-gray-400 hover:text-white transition-colors"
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
                            <div
                              key={user.id}
                              className="flex items-center justify-between p-3 bg-gray-800 bg-opacity-50 rounded-lg hover:bg-opacity-70 transition-all duration-200"
                            >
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
                                    {roomAdminId &&
                                      String(user.id) ===
                                        String(roomAdminId) && (
                                        <span className="text-yellow-300 text-xs bg-yellow-600 bg-opacity-50 px-2 py-1 rounded-full font-bold border border-yellow-400">
                                          👑 Admin
                                        </span>
                                      )}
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
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat Sidebar */}
              {/* Chat Sidebar with animation */}
              <div
                className={`fixed top-0 right-0 h-full z-40 bg-white shadow-2xl border-l border-gray-300 transition-transform duration-500 ease-in-out ${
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
                {/* The rest of your main content goes here, but NOT the BaseController */}
              </div>

              {/* Bottom Center - Base Controller (always centered, never slides) */}
              <BaseController
                onEndCall={handleEndCall}
                onToggleMute={handleToggleMute}
                onToggleVideo={handleToggleVideo}
                onToggleChat={handleToggleChat}
                isMuted={isMuted}
                isVideoOff={isVideoOff}
                isChatOpen={isChatOpen}
                unreadMessageCount={unreadMessageCount}
              />

              {/* for chatgpt integration */}

              {/* --- Add this block for your ChatGPT widget --- */}
              <div
                className="fixed top-8 right-8 z-50"
                style={{ pointerEvents: "auto" }}
              >
                {/* <ChatGPTWidget /> */}
              </div>
              {/* --- End ChatGPT widget block --- */}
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
          )}
        </div>
      </div>
    </>
  );
};

export default Page;
