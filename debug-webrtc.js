// Debug script to test WebRTC functionality
// Run this in browser console to check WebRTC state

function debugWebRTC() {
  console.log('=== WebRTC Debug Information ===');
  
  // Check if webRTCManager is available
  if (typeof webRTCManager !== 'undefined') {
    console.log('✅ WebRTC Manager found');
    console.log('Local Stream:', !!webRTCManager.localStream);
    console.log('Current User ID:', webRTCManager.currentUserId);
    console.log('Room ID:', webRTCManager.roomId);
    console.log('Peer Connections:', webRTCManager.peerConnections.size);
    console.log('Remote Video Elements:', webRTCManager.remoteVideoElements.size);
    console.log('Is Muted:', webRTCManager.isMuted);
    console.log('Is Video Off:', webRTCManager.isVideoOff);
    
    if (webRTCManager.localStream) {
      console.log('Local Stream Tracks:');
      webRTCManager.localStream.getTracks().forEach((track, index) => {
        console.log(`  Track ${index}: ${track.kind} - enabled: ${track.enabled}, ready: ${track.readyState}`);
      });
    }
    
    console.log('Peer Connections Details:');
    webRTCManager.peerConnections.forEach((peerConnection, userId) => {
      console.log(`  User ${userId}:`);
      console.log(`    Connection State: ${peerConnection.connectionState}`);
      console.log(`    ICE Connection State: ${peerConnection.iceConnectionState}`);
      console.log(`    Signaling State: ${peerConnection.signalingState}`);
      console.log(`    Senders: ${peerConnection.getSenders().length}`);
      console.log(`    Receivers: ${peerConnection.getReceivers().length}`);
    });
    
  } else {
    console.log('❌ WebRTC Manager not found');
  }
  
  // Check videos container
  const videosContainer = document.getElementById('videos-container');
  if (videosContainer) {
    console.log('✅ Videos container found');
    console.log('Video containers count:', videosContainer.children.length);
    Array.from(videosContainer.children).forEach((container, index) => {
      const video = container.querySelector('video');
      if (video) {
        console.log(`  Video ${index}: ${video.id}, ready state: ${video.readyState}, has source: ${!!video.srcObject}`);
      }
    });
  } else {
    console.log('❌ Videos container not found');
  }
  
  // Check getUserMedia support
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    console.log('✅ getUserMedia supported');
  } else {
    console.log('❌ getUserMedia not supported');
  }
  
  // Check HTTPS
  if (location.protocol === 'https:' || location.hostname === 'localhost') {
    console.log('✅ Secure context (HTTPS or localhost)');
  } else {
    console.log('❌ Insecure context - WebRTC may not work properly');
  }
  
  console.log('=== End Debug Information ===');
}

// Make function available globally
window.debugWebRTC = debugWebRTC;

// Auto-run if called directly
if (typeof window !== 'undefined') {
  console.log('WebRTC Debug script loaded. Call debugWebRTC() to run diagnostics.');
}