// WebRTC utility functions for audio/video communication
class WebRTCManager {
  constructor() {
    console.log("Creating new WebRTCManager instance");
    this.localStream = null;
    this.peerConnections = new Map(); // Store peer connections by socket ID
    this.localVideoElement = null;
    this.remoteVideoElements = new Map(); // Store remote video elements by socket ID
    this.isMuted = false;
    this.isVideoOff = false;
    this.socket = null;
    this.roomId = null;
    this.currentUserId = null;
    console.log("WebRTCManager instance created");
  }

  // Initialize WebRTC with socket connection
  init(socket, roomId, currentUserId) {
    console.log(
      `🚀 Initializing WebRTC for user ${currentUserId} in room ${roomId}`
    );
    this.socket = socket;
    this.roomId = roomId;
    this.currentUserId = currentUserId;
    console.log(
      `✅ WebRTC manager initialized with socket: ${!!socket}, roomId: ${roomId}, currentUserId: ${currentUserId}`
    );

    // Set up socket event listeners for WebRTC signaling
    this.setupSocketListeners();
  }

  // Set up socket event listeners for WebRTC signaling
  setupSocketListeners() {
    if (!this.socket) return;
    console.log("Setting up WebRTC socket listeners");

    // Listen for WebRTC offer from another peer
    this.socket.on("webrtc-offer", (data) => {
      console.log("Received WebRTC offer", data);
      this.handleOffer(data);
    });

    // Listen for WebRTC answer from another peer
    this.socket.on("webrtc-answer", (data) => {
      console.log("Received WebRTC answer", data);
      this.handleAnswer(data);
    });

    // Listen for ICE candidates
    this.socket.on("webrtc-ice-candidate", (data) => {
      console.log("Received WebRTC ICE candidate", data);
      this.handleIceCandidate(data);
    });

    // Listen for user leaving to clean up connections
    this.socket.on("user-left", (userId) => {
      console.log(`User ${userId} left, cleaning up connection`);
      this.cleanupPeerConnection(userId);
    });

    console.log("WebRTC socket listeners set up");
  }

  // Get user media (audio and video)
  async getUserMedia() {
    try {
      console.log("🎥 Requesting user media");
      console.log("📱 Current user ID:", this.currentUserId);
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30 },
        },
      });

      console.log("✅ Successfully acquired local audio/video stream");
      // Ensure tracks are enabled
      this.localStream.getTracks().forEach((track) => {
        track.enabled = true;
      });

      // Attach local stream to local video element in the grid
      this.handleRemoteStream(this.localStream, this.currentUserId || "local");

      // Add local stream to any existing peer connections that don't have it yet
      this.updateExistingPeerConnections();

      return this.localStream;
    } catch (error) {
      console.error("❌ Error accessing media devices:", error);
      throw error;
    }
  }

  // Create peer connection for a new user
  createPeerConnection(remoteUserId) {
    console.log(`Creating peer connection for user ${remoteUserId}`);
    console.log(`Local stream available: ${!!this.localStream}`);
    // Create RTCPeerConnection
    const peerConnection = new RTCPeerConnection({
      iceServers: [
        {
          urls: "stun:stun.l.google.com:19302",
        },
        {
          urls: "stun:stun1.l.google.com:19302",
        },
      ],
    });
    console.log(`Created RTCPeerConnection for user ${remoteUserId}`);

    // Add local stream to peer connection
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, this.localStream);
      });
    }

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        console.log(
          `Generated ICE candidate for user ${remoteUserId}`,
          event.candidate
        );
        this.socket.emit("webrtc-ice-candidate", {
          targetUserId: remoteUserId,
          candidate: event.candidate,
        });
      }
    };

    // Handle remote stream
    peerConnection.ontrack = (event) => {
      console.log(
        `🎥 Received remote track from user ${remoteUserId}`,
        event.track
      );
      console.log(
        `📹 Track kind: ${event.track.kind}, Track ID: ${event.track.id}, Enabled: ${event.track.enabled}`
      );
      console.log(`📺 Event streams:`, event.streams);
      console.log(`🔢 Event streams length:`, event.streams.length);
      if (event.streams.length > 0) {
        const stream = event.streams[0];
        console.log(`🎬 Stream tracks:`, stream.getTracks());
        console.log(`🎬 Stream video tracks:`, stream.getVideoTracks().length);
        console.log(`🎬 Stream audio tracks:`, stream.getAudioTracks().length);
        stream.getVideoTracks().forEach((track, i) => {
          console.log(
            `🎥 Video track ${i}: enabled=${track.enabled}, muted=${track.muted}, readyState=${track.readyState}`
          );
        });
        this.handleRemoteStream(stream, remoteUserId);
      } else {
        console.warn(`⚠️ No streams in ontrack event for user ${remoteUserId}`);
      }
    };

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      console.log(
        `Connection state for ${remoteUserId}: ${peerConnection.connectionState}`
      );
      if (
        peerConnection.connectionState === "failed" ||
        peerConnection.connectionState === "disconnected"
      ) {
        console.log(`Cleaning up peer connection for ${remoteUserId}`);
        this.cleanupPeerConnection(remoteUserId);
      }
    };

    // Store peer connection
    this.peerConnections.set(remoteUserId, peerConnection);
    return peerConnection;
  }

  // Create offer for a new peer connection
  async createOffer(remoteUserId, forceRenegotiation = false) {
    try {
      console.log(
        `Creating offer for user ${remoteUserId}, force: ${forceRenegotiation}`
      );

      // Check if connection already exists (unless forcing renegotiation)
      if (this.peerConnections.has(remoteUserId) && !forceRenegotiation) {
        console.log(
          `Peer connection already exists for user ${remoteUserId}, skipping offer creation`
        );
        return;
      }

      // If forcing renegotiation, use existing peer connection
      let peerConnection;
      if (forceRenegotiation && this.peerConnections.has(remoteUserId)) {
        console.log(
          `🔄 Using existing peer connection for renegotiation with user ${remoteUserId}`
        );
        peerConnection = this.peerConnections.get(remoteUserId);
      } else {
        console.log(`🆕 Creating new peer connection for user ${remoteUserId}`);
        peerConnection = this.createPeerConnection(remoteUserId);
      }

      console.log(`Local stream available: ${!!this.localStream}`);
      console.log(`Local stream tracks:`, this.localStream?.getTracks() || []);
      console.log(
        `Current peer connections:`,
        Array.from(this.peerConnections.keys())
      );

      // Verify tracks were added to peer connection
      const senders = peerConnection.getSenders();
      console.log(
        `Senders added to peer connection for ${remoteUserId}:`,
        senders.length
      );
      senders.forEach((sender, index) => {
        console.log(
          `Sender ${index}:`,
          sender.track ? `${sender.track.kind} track` : "no track"
        );
      });

      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);
      console.log(`Created offer for user ${remoteUserId}`, offer);

      // Send offer to remote user
      this.socket.emit("webrtc-offer", {
        targetUserId: remoteUserId,
        offer: peerConnection.localDescription,
      });
      console.log(`Sent offer to user ${remoteUserId}`);
    } catch (error) {
      console.error("Error creating offer:", error);
    }
  }

  // Handle offer from another peer
  async handleOffer(data) {
    try {
      const { targetUserId, offer } = data;
      console.log(`Handling offer from user ${targetUserId}`, offer);
      console.log(`Local stream available: ${!!this.localStream}`);
      console.log(`Local stream tracks:`, this.localStream?.getTracks() || []);

      const peerConnection = this.createPeerConnection(targetUserId);
      console.log(
        `Created peer connection for offer from user ${targetUserId}`
      );

      // Verify tracks were added to peer connection
      const senders = peerConnection.getSenders();
      console.log(
        `Senders added to peer connection for ${targetUserId}:`,
        senders.length
      );
      senders.forEach((sender, index) => {
        console.log(
          `Sender ${index}:`,
          sender.track ? `${sender.track.kind} track` : "no track"
        );
      });

      await peerConnection.setRemoteDescription(offer);
      console.log(`Set remote description for user ${targetUserId}`);

      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);
      console.log(`Created and set local description for user ${targetUserId}`);

      // Send answer back to remote user
      this.socket.emit("webrtc-answer", {
        targetUserId: targetUserId,
        answer: peerConnection.localDescription,
      });
      console.log(`Sent answer to user ${targetUserId}`);
    } catch (error) {
      console.error("Error handling offer:", error);
    }
  }

  // Handle answer from another peer
  async handleAnswer(data) {
    try {
      const { targetUserId, answer } = data;
      console.log(`Handling answer from user ${targetUserId}`, answer);
      console.log(
        `Current peer connections:`,
        Array.from(this.peerConnections.keys())
      );

      const peerConnection = this.peerConnections.get(targetUserId);
      if (peerConnection) {
        console.log(
          `Peer connection state before setting remote description: ${peerConnection.signalingState}`
        );

        // Only set remote description if we're in the right state
        if (peerConnection.signalingState === "have-local-offer") {
          await peerConnection.setRemoteDescription(answer);
          console.log(`Set remote description for user ${targetUserId}`);
        } else {
          console.warn(
            `Ignoring answer from user ${targetUserId} - wrong signaling state: ${peerConnection.signalingState}`
          );
        }
      } else {
        console.log(`No peer connection found for user ${targetUserId}`);
      }
    } catch (error) {
      console.error("Error handling answer:", error);
    }
  }

  // Handle ICE candidate from another peer
  async handleIceCandidate(data) {
    try {
      const { targetUserId, candidate } = data;
      console.log(
        `Handling ICE candidate from user ${targetUserId}`,
        candidate
      );
      console.log(
        `Current peer connections:`,
        Array.from(this.peerConnections.keys())
      );

      const peerConnection = this.peerConnections.get(targetUserId);
      if (peerConnection) {
        await peerConnection.addIceCandidate(candidate);
        console.log(`Added ICE candidate for user ${targetUserId}`);
      } else {
        console.log(`No peer connection found for user ${targetUserId}`);
      }
    } catch (error) {
      console.error("Error handling ICE candidate:", error);
    }
  }

  // Handle remote stream
  handleRemoteStream(stream, remoteUserId) {
    // console.log(`🎬 Received remote stream from ${remoteUserId}`);
    // console.log(`🎬 Stream active: ${stream.active}, id: ${stream.id}`);
    // console.log(`🎬 Stream tracks:`, stream.getTracks().length);

    // Detailed track information
    stream.getTracks().forEach((track, index) => {
      console.log(
        `🎬 Track ${index}: ${track.kind}, enabled: ${track.enabled}, muted: ${track.muted}, readyState: ${track.readyState}`
      );
    });

    // Create or update remote video element
    let videoElement = this.remoteVideoElements.get(remoteUserId);
    let needsRecreation = false;

    // Check if existing element is still in DOM
    if (videoElement && !document.contains(videoElement)) {
      console.log(
        `⚠️ Video element for user ${remoteUserId} was removed from DOM, needs recreation`
      );
      this.remoteVideoElements.delete(remoteUserId);
      videoElement = null;
      needsRecreation = true;
    }

    if (!videoElement || needsRecreation) {
      console.log(`➕ Creating new video element for user ${remoteUserId}`);

      // Clean up any orphaned containers first
      const existingContainer = document.getElementById(
        `video-container-${remoteUserId}`
      );
      if (existingContainer) {
        console.log(`🗑️ Removing orphaned container for user ${remoteUserId}`);
        existingContainer.remove();
      }

      // Create container for remote video
      const container = document.createElement("div");
      container.className =
        "w-32 h-32 rounded-lg overflow-hidden shadow-2xl border-2 border-white border-opacity-50";
      container.id = `video-container-${remoteUserId}`;
      console.log(
        `📦 Created container for user ${remoteUserId} with id ${container.id} and class ${container.className}`
      );

      // Create video element
      videoElement = document.createElement("video");
      videoElement.autoplay = true;
      videoElement.controls = false;
      // Only mute local video, not remote
      videoElement.muted = remoteUserId === this.currentUserId || remoteUserId === "local";
      videoElement.playsInline = true;
      videoElement.className = "w-full h-full object-cover";
      videoElement.id = `video-${remoteUserId}`;
      console.log(
        `📺 Created video element for user ${remoteUserId} with id ${videoElement.id}`
      );
      console.log(`Video element muted: ${videoElement.muted}`);

      // Add video element to container
      container.appendChild(videoElement);

      // Wait for React to finish rendering, then add to videos container
      const addToContainer = () => {
        const videosContainer = document.getElementById("videos-container");
        if (videosContainer) {
          videosContainer.appendChild(container);
          console.log(`✅ Added video container for user ${remoteUserId}`);
          console.log(
            `📊 Videos container children count: ${videosContainer.children.length}`
          );

          // Verify the element is actually in the DOM
          setTimeout(() => {
            const stillInDom = document.contains(container);
            console.log(
              `🔍 Container for user ${remoteUserId} still in DOM after 100ms: ${stillInDom}`
            );
            if (!stillInDom) {
              console.log(`⚠️ Container was removed, React may be interfering`);
            }
          }, 100);
        } else {
          console.error("❌ Videos container not found, retrying...");
          // Retry finding the container - might be created by React later
          setTimeout(addToContainer, 200);
        }
      };

      // Add container immediately, but also set up retry logic
      addToContainer();

      this.remoteVideoElements.set(remoteUserId, videoElement);
    }

    // Only set srcObject if different
    if (videoElement.srcObject !== stream) {
      videoElement.srcObject = stream;
    }

    // Set video properties
    videoElement.autoplay = true;
    videoElement.playsInline = true;
    videoElement.muted = remoteUserId === this.currentUserId || remoteUserId === "local";

    // Try to play video, retry if it fails
    const tryPlay = (attempt = 1) => {
      videoElement.play().catch((err) => {
        if (attempt < 3) {
          setTimeout(() => tryPlay(attempt + 1), 300);
        } else {
          console.warn(`Could not play video for user ${remoteUserId}:`, err);
        }
      });
    };
    setTimeout(() => tryPlay(), 100);

    // Remove fallback repeated play/srcObject logic
  }

  // Utility: Force re-attach all remote streams (for debugging)
  forceAttachRemoteVideos() {
    this.remoteVideoElements.forEach((videoElement, userId) => {
      if (videoElement && videoElement.srcObject) {
        videoElement.srcObject = videoElement.srcObject;
        videoElement.play().catch(() => {});
      }
    });
    console.log("✅ Forced re-attach of all remote video streams");
  }

  // Toggle mute state
  toggleMute() {
    this.isMuted = !this.isMuted;

    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = !this.isMuted;
      });
    }

    // Notify other users about mute status
    if (this.socket) {
      this.socket.emit("user-mute-status", {
        roomId: this.roomId,
        isMuted: this.isMuted,
      });
    }

    return this.isMuted;
  }

  // Toggle video state
  toggleVideo() {
    this.isVideoOff = !this.isVideoOff;

    if (this.localStream) {
      this.localStream.getVideoTracks().forEach((track) => {
        track.enabled = !this.isVideoOff;
      });
    }

    // Notify other users about video status
    if (this.socket) {
      this.socket.emit("user-video-status", {
        roomId: this.roomId,
        isVideoOff: this.isVideoOff,
      });
    }

    return this.isVideoOff;
  }

  // Stop all video tracks and remove from peer connections
  stopVideoTracks() {
    if (this.localStream) {
      const videoTracks = this.localStream.getVideoTracks();
      videoTracks.forEach((track) => {
        track.enabled = false;
        track.stop();
      });
      // Remove video tracks from peer connections
      this.peerConnections.forEach((peerConnection) => {
        peerConnection.getSenders().forEach((sender) => {
          if (sender.track && sender.track.kind === "video") {
            peerConnection.removeTrack(sender);
          }
        });
      });
    }
  }

  // Start video tracks by getting new media stream and adding to peer connections
  async startVideoTracks() {
    try {
      const videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
      let audioTracks = [];
      if (this.localStream) {
        audioTracks = this.localStream.getAudioTracks();
      }
      const newStream = new MediaStream([
        ...audioTracks,
        ...videoStream.getVideoTracks(),
      ]);
      this.localStream = newStream;

      // Update local video element so YOU see yourself
      const localVideoElement = this.remoteVideoElements.get(this.currentUserId || "local");
      if (localVideoElement) {
        localVideoElement.srcObject = newStream;
        localVideoElement.muted = true;
        setTimeout(() => {
          localVideoElement.play().catch(() => {});
        }, 100);
      } else {
        // If not present, create and attach
        this.handleRemoteStream(newStream, this.currentUserId || "local");
      }

      // Remove old video tracks from peer connections
      this.peerConnections.forEach((peerConnection) => {
        peerConnection.getSenders().forEach((sender) => {
          if (sender.track && sender.track.kind === "video") {
            peerConnection.removeTrack(sender);
          }
        });
      });

      // Add new video tracks to peer connections
      this.peerConnections.forEach((peerConnection, userId) => {
        newStream.getVideoTracks().forEach((track) => {
          peerConnection.addTrack(track, newStream);
        });
        // Renegotiate so others see your video
        this.createOffer(userId, true);
      });

      return newStream;
    } catch (error) {
      console.error("Error starting video tracks:", error);
      throw error;
    }
  }

  // Clean up peer connection for a user
  cleanupPeerConnection(userId) {
    console.log(`Cleaning up peer connection for user ${userId}`);
    const peerConnection = this.peerConnections.get(userId);
    if (peerConnection) {
      console.log(`Closing peer connection for user ${userId}`);
      peerConnection.close();
      this.peerConnections.delete(userId);
      console.log(`Closed peer connection for user ${userId}`);
    } else {
      console.log(`No peer connection found for user ${userId}`);
    }

    const videoElement = this.remoteVideoElements.get(userId);
    if (videoElement) {
      console.log(`Removing video element for user ${userId}`);
      // Remove the container element
      const container = videoElement.parentElement;
      if (container) {
        console.log(`Removing video container for user ${userId}`);
        container.remove();
        console.log(`Removed video container for user ${userId}`);
      }
      this.remoteVideoElements.delete(userId);
      console.log(`Removed video element for user ${userId}`);
    } else {
      console.log(`No video element found for user ${userId}`);
    }
  }

  // Clean up all connections
  cleanup() {
    console.log("Cleaning up all WebRTC connections");
    console.log(`Current peer connections: ${this.peerConnections.size}`);
    console.log(
      `Current remote video elements: ${this.remoteVideoElements.size}`
    );
    // Clean up local stream
    if (this.localStream) {
      console.log("Stopping local stream tracks");
      this.localStream.getTracks().forEach((track) => {
        console.log(`Stopping track ${track.id}`);
        track.stop();
      });
      this.localStream = null;
    }

    // Clean up local video element
    const localVideoElement = this.remoteVideoElements.get(
      this.currentUserId || "local"
    );
    if (localVideoElement) {
      console.log("Clearing local video element source");
      localVideoElement.srcObject = null;
    }

    // Clean up all peer connections
    console.log("Closing all peer connections");
    this.peerConnections.forEach((peerConnection, userId) => {
      console.log(`Closing peer connection for user ${userId}`);
      peerConnection.close();
      this.cleanupPeerConnection(userId);
    });

    this.peerConnections.clear();
    this.remoteVideoElements.clear();
    console.log("Cleaned up all WebRTC connections");
  }

  // Update existing peer connections with local stream
  updateExistingPeerConnections() {
    if (!this.localStream) {
      console.log("No local stream to add to peer connections");
      return;
    }

    console.log("Updating existing peer connections with local stream");
    console.log(
      "Existing peer connections:",
      Array.from(this.peerConnections.keys())
    );

    this.peerConnections.forEach((peerConnection, userId) => {
      console.log(`Checking peer connection for user ${userId}`);
      const senders = peerConnection.getSenders();
      console.log(`Current senders for user ${userId}:`, senders.length);

      // Check if we already have tracks for this peer connection
      const hasVideoTrack = senders.some(
        (sender) => sender.track && sender.track.kind === "video"
      );
      const hasAudioTrack = senders.some(
        (sender) => sender.track && sender.track.kind === "audio"
      );

      console.log(
        `User ${userId} - hasVideo: ${hasVideoTrack}, hasAudio: ${hasAudioTrack}`
      );

      // Add missing tracks
      this.localStream.getTracks().forEach((track) => {
        const trackExists = senders.some((sender) => sender.track === track);
        if (!trackExists) {
          console.log(
            `Adding ${track.kind} track to peer connection for user ${userId}`
          );
          peerConnection.addTrack(track, this.localStream);
        } else {
          console.log(`${track.kind} track already exists for user ${userId}`);
        }
      });
    });
  }

  // Debug method to check all video elements
  debugAllVideos() {
    console.log(`🔍 === DEBUG ALL VIDEOS ===`);
    console.log(
      `📊 Total remote video elements: ${this.remoteVideoElements.size}`
    );

    this.remoteVideoElements.forEach((videoElement, userId) => {
      console.log(`\n🎥 === USER ${userId} ===`);
      console.log(`📺 Element ID: ${videoElement.id}`);
      console.log(`📺 Paused: ${videoElement.paused}`);
      console.log(`📺 ReadyState: ${videoElement.readyState}`);
      console.log(`📺 CurrentTime: ${videoElement.currentTime}`);
      console.log(`📺 Duration: ${videoElement.duration}`);
      console.log(`📺 VideoWidth: ${videoElement.videoWidth}`);
      console.log(`📺 VideoHeight: ${videoElement.videoHeight}`);
      console.log(`📺 Muted: ${videoElement.muted}`);
      console.log(`📺 Volume: ${videoElement.volume}`);

      if (videoElement.srcObject) {
        const stream = videoElement.srcObject;
        console.log(`🎬 Stream ID: ${stream.id}`);
        console.log(`🎬 Stream active: ${stream.active}`);
        console.log(`🎬 Stream tracks: ${stream.getTracks().length}`);
        stream.getTracks().forEach((track, i) => {
          console.log(
            `  🎬 Track ${i}: ${track.kind}, enabled=${track.enabled}, muted=${track.muted}, readyState=${track.readyState}`
          );
        });

        // Try to force play this video
        console.log(`🎮 Attempting to play video for user ${userId}`);
        videoElement
          .play()
          .then(() => {
            console.log(`✅ Successfully played video for user ${userId}`);
          })
          .catch((error) => {
            console.error(`❌ Failed to play video for user ${userId}:`, error);
          });
      } else {
        console.log(`❌ No srcObject for user ${userId}`);
      }
    });
  }

  // Force refresh video stream (recreate getUserMedia)
  async forceRefreshVideo() {
    console.log(`🔄 === FORCE REFRESH VIDEO STREAM ===`);

    try {
      // Stop current local stream if it exists
      if (this.localStream) {
        console.log(`🛑 Stopping current local stream`);
        this.localStream.getTracks().forEach((track) => {
          console.log(`🛑 Stopping track: ${track.kind}, id: ${track.id}`);
          track.stop();
        });
      }

      // Get new stream
      console.log(`🎥 Getting fresh user media`);
      await this.getUserMedia();

      // Update all peer connections with new stream
      if (this.localStream) {
        console.log(`🔄 Updating peer connections with new stream`);
        this.peerConnections.forEach(async (peerConnection, userId) => {
          console.log(`🔄 Updating peer connection for user ${userId}`);

          // Remove old senders
          const oldSenders = peerConnection.getSenders();
          for (const sender of oldSenders) {
            if (sender.track) {
              console.log(`🗑️ Removing old ${sender.track.kind} track`);
              peerConnection.removeTrack(sender);
            }
          }

          // Add new tracks
          this.localStream.getTracks().forEach((track) => {
            console.log(
              `➕ Adding new ${track.kind} track: enabled=${track.enabled}, muted=${track.muted}`
            );
            peerConnection.addTrack(track, this.localStream);
          });

          // Create new offer with force renegotiation
          console.log(
            `📤 Creating new offer for user ${userId} with force renegotiation`
          );
          await this.createOffer(userId, true);
        });
      }

      console.log(`✅ Video stream refresh completed`);
      return true;
    } catch (error) {
      console.error(`❌ Error refreshing video stream:`, error);
      return false;
    }
  }
}

// Export singleton instance
const webRTCManagerInstance = new WebRTCManager();
if (typeof window !== "undefined") {
  window.webRTCManagerInstance = webRTCManagerInstance;
  window.debugWebRTCVideos = () => webRTCManagerInstance.debugAllVideos();
  window.forceRefreshVideo = () => webRTCManagerInstance.forceRefreshVideo();
  window.recreateVideoElements = () => {
    console.log("🔄 === RECREATE ALL VIDEO ELEMENTS ===");

    // Get all current stream data
    const streamData = [];
    webRTCManagerInstance.remoteVideoElements.forEach(
      (videoElement, userId) => {
        if (videoElement && videoElement.srcObject) {
          streamData.push({
            userId: userId,
            stream: videoElement.srcObject,
          });
          console.log(`📝 Saved stream data for user ${userId}`);
        }
      }
    );

    // Clear all current video elements
    webRTCManagerInstance.remoteVideoElements.clear();

    // Remove all video containers
    const videosContainer = document.getElementById("videos-container");
    if (videosContainer) {
      while (videosContainer.firstChild) {
        videosContainer.removeChild(videosContainer.firstChild);
      }
      console.log("🗑️ Cleared all video containers");
    }

    // Recreate video elements with saved streams
    streamData.forEach((data) => {
      console.log(`🔄 Recreating video element for user ${data.userId}`);
      webRTCManagerInstance.handleRemoteStream(data.stream, data.userId);
    });

    console.log("✅ All video elements recreated");
  };

  // Ultimate React-independent fix
  window.fixVideoNow = () => {
    console.log("🚀 === ULTIMATE REACT-INDEPENDENT VIDEO FIX ===");

    // Create completely React-independent container
    let independentContainer = document.getElementById(
      "independent-video-container"
    );
    if (!independentContainer) {
      independentContainer = document.createElement("div");
      independentContainer.id = "independent-video-container";
      independentContainer.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 10px;
        background: rgba(0,0,0,0.1);
        padding: 10px;
        border-radius: 10px;
      `;
      document.body.appendChild(independentContainer);
      console.log("� Created React-independent container");
    } else {
      independentContainer.innerHTML = "";
      console.log("🗑️ Cleared existing independent container");
    }

    // Get all streams
    const streams = new Map();
    webRTCManagerInstance.remoteVideoElements.forEach(
      (videoElement, userId) => {
        if (videoElement && videoElement.srcObject) {
          streams.set(userId, videoElement.srcObject);
          console.log(`📡 Found stream for user ${userId}`);
        }
      }
    );

    // Clear React-managed elements
    webRTCManagerInstance.remoteVideoElements.clear();
    const reactContainer = document.getElementById("videos-container");
    if (reactContainer) {
      reactContainer.innerHTML = "";
    }

    console.log(`🎬 Processing ${streams.size} video streams`);

    // Create videos in React-independent container
    streams.forEach((stream, userId) => {
      console.log(`🎯 Creating independent video for user ${userId}`);

      const videoContainer = document.createElement("div");
      videoContainer.style.cssText = `
        width: 200px;
        height: 150px;
        border: 3px solid #00ff00;
        border-radius: 8px;
        overflow: hidden;
        background: #000;
        position: relative;
      `;

      const video = document.createElement("video");
      video.id = `independent-video-${userId}`;
      video.style.cssText = `
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      `;

      // Set video properties
      video.autoplay = true;
      video.playsInline = true;
      video.controls = false;
      video.muted = userId == webRTCManagerInstance.currentUserId;

      const label = document.createElement("div");
      label.textContent = `User ${userId}`;
      label.style.cssText = `
        position: absolute;
        top: 5px;
        left: 5px;
        background: #00ff00;
        color: black;
        padding: 2px 6px;
        border-radius: 3px;
        font-size: 12px;
        font-weight: bold;
      `;

      videoContainer.appendChild(video);
      videoContainer.appendChild(label);
      independentContainer.appendChild(videoContainer);

      // Set stream and play immediately
      video.srcObject = stream;
      console.log(
        `🎬 Set stream for user ${userId}, tracks: ${stream.getTracks().length}`
      );

      webRTCManagerInstance.remoteVideoElements.set(userId, video);

      // Multiple play attempts
      let playAttempts = 0;
      const tryPlay = () => {
        playAttempts++;
        console.log(`🎮 Play attempt ${playAttempts} for user ${userId}`);

        video
          .play()
          .then(() => {
            console.log(`✅ SUCCESS: Video playing for user ${userId}`);
          })
          .catch((error) => {
            console.log(
              `⚠️ Play attempt ${playAttempts} failed for user ${userId}: ${error.message}`
            );
            if (playAttempts < 3) {
              setTimeout(tryPlay, 1000);
            } else {
              console.log(`❌ All play attempts failed for user ${userId}`);
            }
          });
      };

      // Start playing after short delay
      setTimeout(tryPlay, 100);
    });

    console.log("✅ React-independent videos created");

    // Add close button
    const closeButton = document.createElement("button");
    closeButton.textContent = "✕";
    closeButton.style.cssText = `
      position: absolute;
      top: -5px;
      right: -5px;
      width: 25px;
      height: 25px;
      border: none;
      background: red;
      color: white;
      border-radius: 50%;
      cursor: pointer;
      font-weight: bold;
    `;
    closeButton.onclick = () => {
      independentContainer.style.display = "none";
      console.log("❌ Independent video container hidden");
    };
    independentContainer.appendChild(closeButton);

    return streams.size;
  };

  // Simple video display fix
  window.showVideoNow = () => {
    console.log("🎯 === DIRECT VIDEO DISPLAY ===");

    // Remove existing video overlays first
    const existingOverlays = document.querySelectorAll(".video-overlay-direct");
    existingOverlays.forEach((overlay) => overlay.remove());

    // Create main container
    const container = document.createElement("div");
    container.className = "video-overlay-direct";
    container.style.cssText = `
      position: fixed !important;
      top: 20px !important;
      right: 20px !important;
      background: rgba(0,0,0,0.9) !important;
      border: 3px solid #00ff00 !important;
      border-radius: 10px !important;
      padding: 15px !important;
      z-index: 999999 !important;
      max-width: 400px !important;
      max-height: 600px !important;
      overflow: auto !important;
    `;

    const title = document.createElement("h3");
    title.textContent = "WebRTC Videos";
    title.style.cssText = "color: white; margin: 0 0 10px 0; font-size: 16px;";
    container.appendChild(title);

    let videoCount = 0;

    // Add local video
    if (webRTCManagerInstance.localStream) {
      const localVideo = document.createElement("video");
      localVideo.srcObject = webRTCManagerInstance.localStream;
      localVideo.autoplay = true;
      localVideo.muted = true;
      localVideo.style.cssText = `
        width: 150px !important;
        height: 120px !important;
        border: 2px solid blue !important;
        border-radius: 5px !important;
        margin: 5px !important;
        display: block !important;
      `;

      const localLabel = document.createElement("div");
      localLabel.textContent = "You (Local)";
      localLabel.style.cssText = "color: cyan; font-size: 12px; margin: 2px;";

      container.appendChild(localLabel);
      container.appendChild(localVideo);
      videoCount++;
    }

    // Add all peer connection streams
    webRTCManagerInstance.peerConnections.forEach((pc, userId) => {
      const receivers = pc.getReceivers();
      const videoReceiver = receivers.find(
        (r) => r.track && r.track.kind === "video"
      );

      if (videoReceiver && videoReceiver.track) {
        const stream = new MediaStream([videoReceiver.track]);

        const remoteVideo = document.createElement("video");
        remoteVideo.srcObject = stream;
        remoteVideo.autoplay = true;
        remoteVideo.muted = false;
        remoteVideo.style.cssText = `
          width: 150px !important;
          height: 120px !important;
          border: 2px solid red !important;
          border-radius: 5px !important;
          margin: 5px !important;
          display: block !important;
        `;

        const remoteLabel = document.createElement("div");
        remoteLabel.textContent = `User ${userId}`;
        remoteLabel.style.cssText =
          "color: yellow; font-size: 12px; margin: 2px;";

        const status = document.createElement("div");
        status.textContent = `Track: ${
          videoReceiver.track.enabled ? "enabled" : "disabled"
        }, ${videoReceiver.track.muted ? "muted" : "unmuted"}`;
        status.style.cssText = "color: orange; font-size: 10px; margin: 2px;";

        container.appendChild(remoteLabel);
        container.appendChild(status);
        container.appendChild(remoteVideo);
        videoCount++;
      }
    });

    // Close button
    const closeBtn = document.createElement("button");
    closeBtn.textContent = "✕";
    closeBtn.style.cssText = `
      position: absolute !important;
      top: 5px !important;
      right: 5px !important;
      background: red !important;
      color: white !important;
      border: none !important;
      border-radius: 50% !important;
      width: 25px !important;
      height: 25px !important;
      cursor: pointer !important;
      font-size: 14px !important;
    `;
    closeBtn.onclick = () => container.remove();
    container.appendChild(closeBtn);

    // Status
    const status = document.createElement("div");
    status.textContent = `Found ${videoCount} video streams`;
    status.style.cssText = "color: lime; font-size: 12px; margin: 5px 0;";
    container.appendChild(status);

    document.body.appendChild(container);
    console.log(`✅ Created direct video display with ${videoCount} streams`);

    return videoCount;
  };

  // Force unmute other user's video
  window.forceUnmuteOtherUser = () => {
    console.log("🔊 === FORCING OTHER USER VIDEO UNMUTE ===");

    webRTCManagerInstance.peerConnections.forEach((pc, userId) => {
      const receivers = pc.getReceivers();
      const videoReceiver = receivers.find(
        (r) => r.track && r.track.kind === "video"
      );

      if (videoReceiver && videoReceiver.track) {
        console.log(`👤 User ${userId} video track:`);
        console.log(
          `   Before: enabled=${videoReceiver.track.enabled}, muted=${videoReceiver.track.muted}`
        );

        // Force enable (this might help)
        videoReceiver.track.enabled = true;

        // Try to clone and replace the track
        try {
          if (videoReceiver.track.getSettings) {
            const settings = videoReceiver.track.getSettings();
            console.log(`   Settings:`, settings);
          }

          console.log(
            `   After: enabled=${videoReceiver.track.enabled}, muted=${videoReceiver.track.muted}`
          );

          // If still muted, request fresh stream from other user
          if (videoReceiver.track.muted) {
            console.log(`   🚨 Track still muted, sending refresh request...`);

            // Send socket message to other user to restart their camera
            if (typeof socket !== "undefined" && socket.connected) {
              socket.emit("request-video-restart", {
                targetUser: userId,
                message: "Your video appears muted, please refresh your camera",
              });
              console.log(`   📡 Sent video restart request to user ${userId}`);
            }
          }
        } catch (error) {
          console.log(`   ❌ Error processing track:`, error);
        }
      }
    });

    // Refresh video display
    setTimeout(() => {
      showVideoNow();
    }, 1000);
  };

  // Ask other user to refresh their camera
  window.askOtherUserRefreshCamera = () => {
    console.log("📞 === ASKING OTHER USER TO REFRESH CAMERA ===");

    if (typeof socket !== "undefined" && socket.connected) {
      // Send message to all users in room
      socket.emit("request-camera-refresh-all", {
        fromUser: webRTCManagerInstance.currentUserId || "unknown",
        message:
          "Another user cannot see your video. Please refresh your camera.",
      });
      console.log("📡 Sent camera refresh request to all users");

      // Also try to restart our WebRTC connection
      webRTCManagerInstance.peerConnections.forEach((pc, userId) => {
        console.log(`🔄 Restarting ICE connection with user ${userId}`);
        pc.restartIce();
      });

      return true;
    } else {
      console.log("❌ Socket not available");
      return false;
    }
  };

  // Simple video fix based on documentation pattern
  window.simpleVideoFix = () => {
    console.log("🔧 === SIMPLE VIDEO FIX (Documentation Pattern) ===");

    // Find socket reference (optional - skip if not available)
    try {
      if (typeof window.socket !== "undefined") {
        console.log(" Found socket at window.socket");
      } else if (typeof globalThis.socket !== "undefined") {
        console.log(" Found socket at globalThis.socket");
      } else {
        console.log(" Socket not found - proceeding without socket features");
      }
    } catch (error) {
      console.log(
        " Socket access error (security) - proceeding without socket:",
        error.message
      );
    }

    // Remove old video overlay
    const existingOverlays = document.querySelectorAll(".simple-video-fix");
    existingOverlays.forEach((overlay) => overlay.remove());

    // Create simple video container like in documentation
    const container = document.createElement("div");
    container.className = "simple-video-fix";
    container.style.cssText = `
      position: fixed !important;
      top: 20px !important;
      left: 20px !important;
      background: rgba(0,0,0,0.9) !important;
      border: 3px solid #ff6600 !important;
      border-radius: 10px !important;
      padding: 15px !important;
      z-index: 999999 !important;
      width: 400px !important;
    `;

    const title = document.createElement("h3");
    title.textContent = "Simple Video Fix";
    title.style.cssText = "color: white; margin: 0 0 10px 0; font-size: 16px;";
    container.appendChild(title);

    // Create local video (like documentation)
    const localVideo = document.createElement("video");
    localVideo.autoplay = true;
    localVideo.muted = true;
    localVideo.playsInline = true;
    localVideo.style.cssText = `
      width: 180px !important;
      height: 135px !important;
      border: 2px solid blue !important;
      margin: 5px !important;
      display: block !important;
    `;

    // Create remote video (like documentation)
    const remoteVideo = document.createElement("video");
    remoteVideo.autoplay = true;
    remoteVideo.muted = false;
    remoteVideo.playsInline = true;
    remoteVideo.style.cssText = `
      width: 180px !important;
      height: 135px !important;
      border: 2px solid red !important;
      margin: 5px !important;
      display: block !important;
    `;

    const localLabel = document.createElement("div");
    localLabel.textContent = "Local Video";
    localLabel.style.cssText = "color: cyan; font-size: 12px; margin: 2px;";

    const remoteLabel = document.createElement("div");
    remoteLabel.textContent = "Remote Video";
    remoteLabel.style.cssText = "color: yellow; font-size: 12px; margin: 2px;";

    container.appendChild(localLabel);
    container.appendChild(localVideo);
    container.appendChild(remoteLabel);
    container.appendChild(remoteVideo);

    // Close button
    const closeBtn = document.createElement("button");
    closeBtn.textContent = "✕";
    closeBtn.style.cssText = `
      position: absolute !important;
      top: 5px !important;
      right: 5px !important;
      background: red !important;
      color: white !important;
      border: none !important;
      border-radius: 50% !important;
      width: 25px !important;
      height: 25px !important;
      cursor: pointer !important;
    `;
    closeBtn.onclick = () => container.remove();
    container.appendChild(closeBtn);

    // Assign local stream (if available)
    if (webRTCManagerInstance.localStream) {
      localVideo.srcObject = webRTCManagerInstance.localStream;
      console.log("✅ Assigned local stream to video");
    }

    // Find remote stream and assign directly (documentation pattern)
    webRTCManagerInstance.peerConnections.forEach((pc, userId) => {
      const receivers = pc.getReceivers();
      const videoReceiver = receivers.find(
        (r) => r.track && r.track.kind === "video"
      );

      if (videoReceiver && videoReceiver.track) {
        console.log(`📺 Found remote video track for user ${userId}`);
        console.log(
          `   Track settings:`,
          videoReceiver.track.getSettings
            ? videoReceiver.track.getSettings()
            : "N/A"
        );

        // Create stream like in documentation: pc.ontrack = (e) => (remoteVideo.current.srcObject = e.streams[0])
        const stream = new MediaStream([videoReceiver.track]);
        remoteVideo.srcObject = stream;

        console.log("✅ Assigned remote stream to video element");

        // Update status
        const status = document.createElement("div");
        status.textContent = `Track: enabled=${videoReceiver.track.enabled}, muted=${videoReceiver.track.muted}`;
        status.style.cssText = "color: orange; font-size: 10px; margin: 2px;";
        container.appendChild(status);
      }
    });

    document.body.appendChild(container);

    return true;
  };

  // ULTIMATE MUTED TRACK FIX
  window.fixMutedTrack = () => {
    console.log("🔥 === ULTIMATE MUTED TRACK FIX ===");

    webRTCManagerInstance.peerConnections.forEach((pc, userId) => {
      console.log(`\n👤 Processing user ${userId}:`);

      const receivers = pc.getReceivers();
      receivers.forEach((receiver, i) => {
        if (receiver.track && receiver.track.kind === "video") {
          console.log(`📹 Video receiver ${i}:`);
          console.log(
            `   Current: enabled=${receiver.track.enabled}, muted=${receiver.track.muted}`
          );
          console.log(`   Settings:`, receiver.track.getSettings());

          // The muted property is read-only but let's try everything
          try {
            // Method 1: Force enable
            receiver.track.enabled = true;

            // Method 2: Try to restart the track if it has restart method
            if (typeof receiver.track.restart === "function") {
              console.log("   🔄 Attempting track restart...");
              receiver.track.restart();
            }

            // Method 3: Check if we can replace the track
            const sender = pc
              .getSenders()
              .find((s) => s.track && s.track.kind === "video");
            if (sender) {
              console.log(
                "   🔄 Found corresponding sender, attempting ICE restart..."
              );
              pc.restartIce();
            }

            // Method 4: Create a new video element with specific attributes to force unmute
            console.log("   📺 Creating fresh video element...");
            const freshVideo = document.createElement("video");
            freshVideo.autoplay = true;
            freshVideo.playsInline = true;
            freshVideo.muted = false; // Explicitly unmuted
            freshVideo.controls = false;

            // Clone the track to a new stream
            const freshStream = new MediaStream([receiver.track]);
            freshVideo.srcObject = freshStream;

            freshVideo.style.cssText = `
              position: fixed !important;
              bottom: 20px !important;
              right: 20px !important;
              width: 200px !important;
              height: 150px !important;
              border: 3px solid lime !important;
              z-index: 999999 !important;
              background: black !important;
            `;

            // Add label
            const label = document.createElement("div");
            label.textContent = `FIXED: User ${userId}`;
            label.style.cssText = `
              position: fixed !important;
              bottom: 175px !important;
              right: 20px !important;
              color: lime !important;
              background: black !important;
              padding: 5px !important;
              border: 1px solid lime !important;
              z-index: 999999 !important;
              font-size: 12px !important;
            `;

            // Remove any existing fixed videos
            const existingFixed =
              document.querySelectorAll("[data-fixed-video]");
            existingFixed.forEach((el) => el.remove());

            freshVideo.setAttribute("data-fixed-video", "true");
            label.setAttribute("data-fixed-video", "true");

            document.body.appendChild(label);
            document.body.appendChild(freshVideo);

            // Add close button
            const closeBtn = document.createElement("button");
            closeBtn.textContent = "✕";
            closeBtn.style.cssText = `
              position: fixed !important;
              bottom: 155px !important;
              right: 200px !important;
              background: red !important;
              color: white !important;
              border: none !important;
              width: 20px !important;
              height: 20px !important;
              z-index: 999999 !important;
              cursor: pointer !important;
            `;
            closeBtn.setAttribute("data-fixed-video", "true");
            closeBtn.onclick = () => {
              const fixedElements =
                document.querySelectorAll("[data-fixed-video]");
              fixedElements.forEach((el) => el.remove());
            };
            document.body.appendChild(closeBtn);

            console.log(`   ✅ Created fresh video element for user ${userId}`);

            // Try to play
            freshVideo
              .play()
              .then(() => {
                console.log(`   ▶️ Video playing successfully`);
              })
              .catch((error) => {
                console.log(`   ❌ Video play error:`, error);
              });
          } catch (error) {
            console.log(`   ❌ Error in track processing:`, error);
          }
        }
      });
    });

    return true;
  };

  // SIMPLE FIX - Both users run this
  window.restartMyVideo = () => {
    console.log("🔄 === RESTARTING MY VIDEO ===");

    // Stop current video tracks
    if (webRTCManagerInstance.localStream) {
      webRTCManagerInstance.localStream.getVideoTracks().forEach((track) => {
        console.log("⏹️ Stopping old video track");
        track.stop();
      });
    }

    // Get fresh video stream
    navigator.mediaDevices
      .getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: true,
      })
      .then((newStream) => {
        console.log("📹 Got fresh video stream");
        webRTCManagerInstance.localStream = newStream;

        // Replace tracks in all peer connections
        webRTCManagerInstance.peerConnections.forEach((pc, userId) => {
          const videoSender = pc
            .getSenders()
            .find((sender) => sender.track && sender.track.kind === "video");

          if (videoSender) {
            const newVideoTrack = newStream.getVideoTracks()[0];
            videoSender.replaceTrack(newVideoTrack).then(() => {
              console.log(`✅ Replaced video track for user ${userId}`);
            });
          }
        });

        // Update local video display
        const localVideo = document.getElementById("localVideo");
        if (localVideo) {
          localVideo.srcObject = newStream;
        }

        console.log("✅ Video restart complete!");
      })
      .catch((error) => {
        console.log("❌ Failed to restart video:", error);
      });
  };
}

export default webRTCManagerInstance;