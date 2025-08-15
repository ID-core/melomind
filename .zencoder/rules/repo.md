# MeloMind - Chat App with Video & Socket.io

## Project Overview
MeloMind is a real-time collaboration platform featuring video calling, chat messaging, collaborative notes, and background music for focused work sessions.

## Tech Stack
- **Frontend**: Next.js 14, React, TailwindCSS
- **Backend**: Node.js, Socket.io
- **Authentication**: Clerk
- **Real-time Communication**: WebRTC for video/audio, Socket.io for signaling
- **APIs**: Google Keep integration for notes

## Key Features
- **Video Calls**: WebRTC-based peer-to-peer video communication
- **Real-time Chat**: Socket.io powered messaging
- **Collaborative Notes**: Google Keep integrated note-taking
- **Background Music**: YouTube embedded players with various categories
- **Room Management**: Public/private rooms with admin controls
- **User Management**: Guest and authenticated user support

## Architecture

### WebRTC Video System
- **Manager**: `src/utils/webrtc.js` - Handles peer connections and media streams
- **UI Controls**: `src/components/BaseController.js` - Video/audio control buttons
- **Room Integration**: Video streams are displayed in room pages

### Socket.io Events
- `join-room` / `leave-room` - Room management
- `webrtc-offer` / `webrtc-answer` / `webrtc-ice-candidate` - WebRTC signaling
- `chat message` - Real-time messaging
- `notes-updated` - Collaborative note editing
- `user-mute-status` / `user-video-status` - Media status updates

### File Structure
```
src/
├── app/
│   ├── room/[id]/page.js          # Main room interface
│   ├── api/                       # API routes
│   └── CreateRoom/                # Room creation
├── components/
│   ├── BaseController.js          # Video/audio controls
│   ├── ChatApp.js                 # Chat interface  
│   ├── Timer.js                   # Session timer
│   └── ...
├── utils/
│   └── webrtc.js                  # WebRTC management
└── ...
```

## Development Notes

### Video Issues Fixed (Latest)
- **Auto-start video**: Video now starts automatically when joining room
- **Initial states**: Proper initialization of video/audio states
- **Stream handling**: Improved local stream management

### Common Issues
1. **Camera not showing**: Usually due to missing getUserMedia() initialization
2. **Peer connections**: Check WebRTC signaling events in browser console
3. **HTTPS required**: WebRTC requires secure context for getUserMedia()

### Environment Setup
- Node.js 18+
- HTTPS development server recommended for WebRTC
- Google Keep API credentials needed for notes feature

## Key Components Interaction
1. Room page initializes socket connection
2. WebRTC manager handles media streams
3. Socket events coordinate between users
4. BaseController provides user controls
5. Video elements are dynamically created in videos-container

## Debugging Tips
- Check browser console for WebRTC logs
- Verify getUserMedia permissions 
- Monitor Socket.io connection events
- Test with multiple browser tabs for peer connections