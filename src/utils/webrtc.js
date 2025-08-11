// WebRTC utility functions for audio/video communication
class WebRTCManager {
  constructor() {
    this.localStream = null;
    this.peerConnections = new Map(); // Store peer connections by socket ID
    this.localVideoElement = null;
    this.remoteVideoElements = new Map(); // Store remote video elements by socket ID
    this.isMuted = true;
    this.isVideoOff = true;
    this.socket = null;
    this.roomId = null;
    this.currentUserId = null;
  }

  // Initialize WebRTC with socket connection
  init(socket, roomId, currentUserId) {
    console.log(`Initializing WebRTC for user ${currentUserId} in room ${roomId}`);
    this.socket = socket;
    this.roomId = roomId;
    this.currentUserId = currentUserId;
    
    // Set up socket event listeners for WebRTC signaling
    this.setupSocketListeners();
  }

  // Set up socket event listeners for WebRTC signaling
  setupSocketListeners() {
    if (!this.socket) return;
    console.log('Setting up WebRTC socket listeners');

    // Listen for WebRTC offer from another peer
    this.socket.on('webrtc-offer', (data) => {
      console.log('Received WebRTC offer', data);
      this.handleOffer(data);
    });

    // Listen for WebRTC answer from another peer
    this.socket.on('webrtc-answer', (data) => {
      console.log('Received WebRTC answer', data);
      this.handleAnswer(data);
    });

    // Listen for ICE candidates
    this.socket.on('webrtc-ice-candidate', (data) => {
      console.log('Received WebRTC ICE candidate', data);
      this.handleIceCandidate(data);
    });

    // Listen for user leaving to clean up connections
    this.socket.on('user-left', (userId) => {
      console.log(`User ${userId} left, cleaning up connection`);
      this.cleanupPeerConnection(userId);
    });
  }

  // Get user media (audio and video)
  async getUserMedia() {
    try {
      console.log('Requesting user media');
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true
      });
      
      console.log('Successfully acquired local audio/video stream');
      
      // Attach local stream to local video element in the grid
      this.handleRemoteStream(this.localStream, this.currentUserId || 'local');
      
      return this.localStream;
    } catch (error) {
      console.error('Error accessing media devices:', error);
      throw error;
    }
  }

  // Create peer connection for a new user
  createPeerConnection(remoteUserId) {
    console.log(`Creating peer connection for user ${remoteUserId}`);
    // Create RTCPeerConnection
    const peerConnection = new RTCPeerConnection({
      iceServers: [
        {
          urls: 'stun:stun.l.google.com:19302'
        },
        {
          urls: 'stun:stun1.l.google.com:19302'
        }
      ]
    });
    console.log(`Created RTCPeerConnection for user ${remoteUserId}`);

    // Add local stream to peer connection
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        console.log(`Adding track to peer connection for user ${remoteUserId}`, track);
        peerConnection.addTrack(track, this.localStream);
      });
    }

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        console.log(`Generated ICE candidate for user ${remoteUserId}`, event.candidate);
        this.socket.emit('webrtc-ice-candidate', {
          targetUserId: remoteUserId,
          candidate: event.candidate
        });
      }
    };

    // Handle remote stream
    peerConnection.ontrack = (event) => {
      console.log(`Received remote track from user ${remoteUserId}`, event.track);
      this.handleRemoteStream(event.streams[0], remoteUserId);
    };

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      console.log(`Connection state for ${remoteUserId}: ${peerConnection.connectionState}`);
      if (peerConnection.connectionState === 'failed' || peerConnection.connectionState === 'disconnected') {
        console.log(`Cleaning up peer connection for ${remoteUserId}`);
        this.cleanupPeerConnection(remoteUserId);
      }
    };

    // Store peer connection
    this.peerConnections.set(remoteUserId, peerConnection);
    return peerConnection;
  }

  // Create offer for a new peer connection
  async createOffer(remoteUserId) {
    try {
      console.log(`Creating offer for user ${remoteUserId}`);
      const peerConnection = this.createPeerConnection(remoteUserId);
      
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);
      console.log(`Created offer for user ${remoteUserId}`, offer);
      
      // Send offer to remote user
      this.socket.emit('webrtc-offer', {
        targetUserId: remoteUserId,
        offer: peerConnection.localDescription
      });
      console.log(`Sent offer to user ${remoteUserId}`);
    } catch (error) {
      console.error('Error creating offer:', error);
    }
  }

  // Handle offer from another peer
  async handleOffer(data) {
    try {
      const { targetUserId, offer } = data;
      console.log(`Handling offer from user ${targetUserId}`, offer);
      
      const peerConnection = this.createPeerConnection(targetUserId);
      console.log(`Created peer connection for offer from user ${targetUserId}`);
      
      await peerConnection.setRemoteDescription(offer);
      console.log(`Set remote description for user ${targetUserId}`);
      
      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);
      console.log(`Created and set local description for user ${targetUserId}`);
      
      // Send answer back to remote user
      this.socket.emit('webrtc-answer', {
        targetUserId: targetUserId,
        answer: peerConnection.localDescription
      });
      console.log(`Sent answer to user ${targetUserId}`);
    } catch (error) {
      console.error('Error handling offer:', error);
    }
  }

  // Handle answer from another peer
  async handleAnswer(data) {
    try {
      const { targetUserId, answer } = data;
      console.log(`Handling answer from user ${targetUserId}`, answer);
      
      const peerConnection = this.peerConnections.get(targetUserId);
      if (peerConnection) {
        await peerConnection.setRemoteDescription(answer);
        console.log(`Set remote description for user ${targetUserId}`);
      } else {
        console.log(`No peer connection found for user ${targetUserId}`);
      }
    } catch (error) {
      console.error('Error handling answer:', error);
    }
  }

  // Handle ICE candidate from another peer
  async handleIceCandidate(data) {
    try {
      const { targetUserId, candidate } = data;
      console.log(`Handling ICE candidate from user ${targetUserId}`, candidate);
      
      const peerConnection = this.peerConnections.get(targetUserId);
      if (peerConnection) {
        await peerConnection.addIceCandidate(candidate);
        console.log(`Added ICE candidate for user ${targetUserId}`);
      } else {
        console.log(`No peer connection found for user ${targetUserId}`);
      }
    } catch (error) {
      console.error('Error handling ICE candidate:', error);
    }
  }

  // Handle remote stream
  handleRemoteStream(stream, remoteUserId) {
    console.log(`Received remote stream from ${remoteUserId}`);
    
    // Create or update remote video element
    let videoElement = this.remoteVideoElements.get(remoteUserId);
    if (!videoElement) {
      console.log(`Creating new video element for user ${remoteUserId}`);
      // Create container for remote video
      const container = document.createElement('div');
      container.className = 'w-32 h-32 rounded-lg overflow-hidden shadow-2xl border-2 border-white border-opacity-50';
      container.id = `video-container-${remoteUserId}`;
      console.log(`Created container for user ${remoteUserId} with id ${container.id} and class ${container.className}`);
      
      // Create video element
      videoElement = document.createElement('video');
      videoElement.autoplay = true;
      videoElement.controls = false;
      videoElement.muted = true; // Mute remote videos to prevent feedback
      videoElement.playsInline = true;
      videoElement.className = 'w-full h-full object-cover';
      videoElement.id = `video-${remoteUserId}`;
      console.log(`Created video element for user ${remoteUserId} with id ${videoElement.id}`);
      
      // Add video element to container
      container.appendChild(videoElement);
      
      // Add container to videos container
      const videosContainer = document.getElementById('videos-container');
      if (videosContainer) {
        videosContainer.appendChild(container);
        console.log(`Added video container for user ${remoteUserId}`);
        console.log(`Videos container children count: ${videosContainer.children.length}`);
        console.log(`Videos container innerHTML: ${videosContainer.innerHTML}`);
      } else {
        console.error('Videos container not found');
        console.log('Document body:', document.body);
        // Fallback: append to body
        document.body.appendChild(container);
      }
      
      this.remoteVideoElements.set(remoteUserId, videoElement);
    }
    
    videoElement.srcObject = stream;
    console.log(`Set stream for remote user ${remoteUserId}`);
    console.log(`Video element ready state: ${videoElement.readyState}`);
    
    // Add event listeners to track video state
    videoElement.onloadedmetadata = () => {
      console.log(`Video metadata loaded for user ${remoteUserId}`);
      console.log(`Video dimensions: ${videoElement.videoWidth}x${videoElement.videoHeight}`);
    };
    
    videoElement.onplay = () => {
      console.log(`Video playing for user ${remoteUserId}`);
    };
    
    videoElement.onerror = (error) => {
      console.error(`Video error for user ${remoteUserId}:`, error);
    };
    
    // Force play if not playing
    if (videoElement.paused) {
      videoElement.play().then(() => {
        console.log(`Video play started for user ${remoteUserId}`);
      }).catch((error) => {
        console.error(`Error playing video for user ${remoteUserId}:`, error);
      });
    }
    
    // Check if video is actually playing
    setTimeout(() => {
      if (videoElement.paused) {
        console.log(`Video still paused for user ${remoteUserId}`);
      } else {
        console.log(`Video is playing for user ${remoteUserId}`);
      }
    }, 1000);
  }

  // Toggle mute state
  toggleMute() {
    this.isMuted = !this.isMuted;
    console.log(`Audio toggled: ${this.isMuted ? 'Muted' : 'Unmuted'}`);
    
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach(track => {
        track.enabled = !this.isMuted;
      });
    }
    
    // Notify other users about mute status
    if (this.socket) {
      this.socket.emit('user-mute-status', {
        roomId: this.roomId,
        isMuted: this.isMuted
      });
    }
    
    return this.isMuted;
  }

  // Toggle video state
  toggleVideo() {
    this.isVideoOff = !this.isVideoOff;
    console.log(`Video toggled: ${this.isVideoOff ? 'Off' : 'On'}`);
    
    if (this.localStream) {
      // Update track enabled state
      this.localStream.getVideoTracks().forEach(track => {
        track.enabled = !this.isVideoOff;
      });
    }
    
    // Notify other users about video status
    if (this.socket) {
      this.socket.emit('user-video-status', {
        roomId: this.roomId,
        isVideoOff: this.isVideoOff
      });
    }
    
    return this.isVideoOff;
  }
  
  // Stop all video tracks
  stopVideoTracks() {
    console.log('Stopping video tracks');
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach(track => {
        track.stop();
        console.log('Stopped video track');
      });
    }
  }
  
  // Start video tracks by getting new media stream
  async startVideoTracks() {
    try {
      console.log('Starting video tracks');
      // Get new video stream
      const videoStream = await navigator.mediaDevices.getUserMedia({
        video: true
      });
      console.log('Got new video stream');
      
      // Get existing audio tracks if we have them
      let audioTracks = [];
      if (this.localStream) {
        audioTracks = this.localStream.getAudioTracks();
      }
      
      // Create new stream with video and existing audio
      const newStream = new MediaStream([...audioTracks, ...videoStream.getVideoTracks()]);
      console.log('Created new stream with video and audio tracks');
      
      // Update all peer connections with new tracks
      this.peerConnections.forEach((peerConnection, userId) => {
        console.log(`Updating peer connection for user ${userId}`);
        // Remove old video tracks
        if (this.localStream) {
          this.localStream.getVideoTracks().forEach(track => {
            const sender = peerConnection.getSenders().find(s => s.track === track);
            if (sender) {
              peerConnection.removeTrack(sender);
              console.log(`Removed old video track from peer connection for user ${userId}`);
            }
          });
        }
        
        // Add new video tracks
        newStream.getVideoTracks().forEach(track => {
          peerConnection.addTrack(track, newStream);
          console.log(`Added new video track to peer connection for user ${userId}`);
        });
      });
      
      // Update local stream reference
      this.localStream = newStream;
      console.log('Updated local stream reference');
      
      // Update the local video element in the grid
      const localVideoElement = this.remoteVideoElements.get(this.currentUserId || 'local');
      if (localVideoElement) {
        localVideoElement.srcObject = newStream;
        console.log('Updated local video element');
      }
      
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
      peerConnection.close();
      this.peerConnections.delete(userId);
      console.log(`Closed peer connection for user ${userId}`);
    }
    
    const videoElement = this.remoteVideoElements.get(userId);
    if (videoElement) {
      // Remove the container element
      const container = videoElement.parentElement;
      if (container) {
        container.remove();
        console.log(`Removed video container for user ${userId}`);
      }
      this.remoteVideoElements.delete(userId);
      console.log(`Removed video element for user ${userId}`);
    }
  }

  // Clean up all connections
  cleanup() {
    console.log('Cleaning up all WebRTC connections');
    // Clean up local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }
    
    // Clean up local video element
    const localVideoElement = this.remoteVideoElements.get(this.currentUserId || 'local');
    if (localVideoElement) {
      localVideoElement.srcObject = null;
    }
    
    // Clean up all peer connections
    this.peerConnections.forEach((peerConnection, userId) => {
      peerConnection.close();
      this.cleanupPeerConnection(userId);
    });
    
    this.peerConnections.clear();
    this.remoteVideoElements.clear();
    console.log('Cleaned up all WebRTC connections');
  }
}

// Export singleton instance
export default new WebRTCManager();