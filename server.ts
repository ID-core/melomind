import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server as SocketIOServer } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

// Create the Next.js app
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  // Create HTTP server
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url!, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  // Initialize Socket.io
  const io = new SocketIOServer(httpServer, {
    cors: {
  origin: [
    "http://localhost:3000",         // dev
    "https://melomind-delta.vercel.app", // your Vercel frontend
  ],
  methods: ["GET", "POST"],
  credentials: true
    }
  });

  // Room management - moved outside connection handler
  const rooms = new Map(); // Store room users
  const socketUsers = new Map(); // Store socket user data

  // Socket.io event handlers - same as your original Express server
  io.on('connection', (socket) => {
    console.log('New User Joined:', socket.id);

    socket.on('join-room', ({ roomId, user }) => {
      console.log(`User ${user.name} joining room ${roomId}`);

      // Leave any previous rooms
      socket.rooms.forEach(room => {
        if (room !== socket.id) {
          socket.leave(room);
        }
      });

      // Join the new room
      socket.join(roomId);

      // Store user info for this socket
      socketUsers.set(socket.id, {
        userId: user.id,
        userName: user.name,
        userInfo: user,
        currentRoom: roomId
      });

      // Get current room users
      if (!rooms.has(roomId)) {
        rooms.set(roomId, new Map());
      }

      const roomUsers = rooms.get(roomId);
      roomUsers.set(user.id, user);

      // Send updated user list to all users in the room
      const userList = Array.from(roomUsers.values());
      io.to(roomId).emit('room-users', userList);

      // Notify others that user joined
      socket.to(roomId).emit('user-joined', user);

      console.log(`Room ${roomId} now has ${userList.length} users`);
    });

    socket.on('leave-room', ({ roomId, userId }) => {
      console.log(`User ${userId} leaving room ${roomId}`);

      socket.leave(roomId);

      // Remove user from room
      if (rooms.has(roomId)) {
        const roomUsers = rooms.get(roomId);
        roomUsers.delete(userId);

        // Send updated user list
        const userList = Array.from(roomUsers.values());
        io.to(roomId).emit('room-users', userList);

        // Notify others that user left
        socket.to(roomId).emit('user-left', userId);

        // Clean up empty rooms
        if (roomUsers.size === 0) {
          rooms.delete(roomId);
        }
      }

      // Remove from socket users
      socketUsers.delete(socket.id);
    });

    // Handle admin removing users from room
    socket.on('remove-user-from-room', ({ roomId, userId }) => {
      console.log(`Admin removing user ${userId} from room ${roomId}`);

      // Find the socket of the user to be removed (compare as strings)
      const userSocket = Array.from(io.sockets.sockets.values()).find(s => {
        const userData = socketUsers.get(s.id);
        return userData && String(userData.userId) === String(userId);
      });

      if (userSocket) {
        // Notify the user they're being removed
        userSocket.emit('removed-from-room', {
          roomId,
          reason: 'Removed by room admin'
        });

        // Remove user from the room
        userSocket.leave(roomId);
      }

      // Remove user from room data (compare as strings)
      if (rooms.has(roomId)) {
        const roomUsers = rooms.get(roomId);
        // Find the key in roomUsers that matches userId as string
        const keyToRemove = Array.from(roomUsers.keys()).find(key => String(key) === String(userId));
        let removedUser = null;
        if (keyToRemove !== undefined) {
          removedUser = roomUsers.get(keyToRemove);
          roomUsers.delete(keyToRemove);
        }

        // Send updated user list
        const userList = Array.from(roomUsers.values());
        io.to(roomId).emit('room-users', userList);

        // Notify others that user was removed
        if (removedUser) {
          socket.to(roomId).emit('user-removed', {
            userName: removedUser.name
          });
        }

        console.log(`User ${userId} removed from room ${roomId}`);
      }
    });

    interface ChatMessage {
      text?: string;
      [key: string]: unknown;
    }

    socket.on('chat message', (msg: ChatMessage | string) => {
      console.log('New Message:', msg);
      // Get sender name from socketUsers map if available
      let senderName = 'Unknown';
      const userData = socketUsers.get(socket.id);
      if (userData && userData.userName) {
        senderName = userData.userName;
      }
      // Robustly extract text and roomId
      let text = '';
      let roomId = '';
      if (msg && typeof msg === 'object') {
        if (typeof msg.text === 'string') text = msg.text;
        if (typeof msg.roomId === 'string') roomId = msg.roomId;
      } else if (typeof msg === 'string') {
        text = msg;
      }
      const outgoing = {
        text: text || '',
        senderName,
        senderId: socket.id,
        timestamp: Date.now()
      };
      if (roomId) {
        console.log('Emitting chat message object to room:', roomId, outgoing);
        io.to(roomId).emit('chat message', outgoing);
      } else {
        console.log('No roomId provided, not emitting message');
      }
      console.log('Msg Emitted');
    });

    // Handle new notes
    socket.on('new-note', ({ roomId, note }) => {
      console.log(`New note in room ${roomId}:`, note);
      // Broadcast note to all users in the room except sender
      socket.to(roomId).emit('note-added', note);
    });

    // Handle notes content updates for real-time collaboration
    socket.on('notes-updated', ({ roomId, content }) => {
      console.log(`Notes updated in room ${roomId}`);
      // Broadcast content update to all users in the room except sender
      socket.to(roomId).emit('notes-content-updated', { roomId, content });
    });

    // Handle user editing status for notes
    socket.on('user-editing-notes', ({ roomId, userId, userName, isEditing }) => {
      console.log(`User ${userName} ${isEditing ? 'started' : 'stopped'} editing notes in room ${roomId}`);
      // Broadcast editing status to all users in the room INCLUDING sender
      io.to(roomId).emit('user-editing-notes', { userId, userName, isEditing, clientId: socket.id });
    });

    // Handle room settings updates
    socket.on('room-settings-updated', ({ roomId, settings }) => {
      console.log(`Room settings updated for room ${roomId}:`, settings);
      // Broadcast settings update to all users in the room except sender
      socket.to(roomId).emit('room-settings-updated', settings);
    });

    // Handle WebRTC signaling
    socket.on('webrtc-offer', (data) => {
      const { targetUserId, offer } = data;
      console.log(`WebRTC offer from ${socket.id} to user ${targetUserId}`);
      console.log('Offer data:', offer);

      // Find the socket for the target user
      const targetSocket = Array.from(io.sockets.sockets.values()).find(s => {
        const userData = socketUsers.get(s.id);
        return userData && String(userData.userId) === String(targetUserId);
      });

      if (targetSocket) {
        console.log(`Found target socket ${targetSocket.id} for user ${targetUserId}`);
        targetSocket.emit('webrtc-offer', {
          targetUserId: socketUsers.get(socket.id)?.userId || socket.id,
          offer
        });
      } else {
        console.error(`No socket found for user ${targetUserId}`);
        console.log('Available users:', Array.from(socketUsers.values()).map(u => u.userId));
      }
    });

    socket.on('webrtc-answer', (data) => {
      const { targetUserId, answer } = data;
      console.log(`WebRTC answer from ${socket.id} to user ${targetUserId}`);
      console.log('Answer data:', answer);

      // Find the socket for the target user
      const targetSocket = Array.from(io.sockets.sockets.values()).find(s => {
        const userData = socketUsers.get(s.id);
        return userData && String(userData.userId) === String(targetUserId);
      });

      if (targetSocket) {
        console.log(`Found target socket ${targetSocket.id} for user ${targetUserId}`);
        targetSocket.emit('webrtc-answer', {
          targetUserId: socketUsers.get(socket.id)?.userId || socket.id,
          answer
        });
      } else {
        console.error(`No socket found for user ${targetUserId}`);
        console.log('Available users:', Array.from(socketUsers.values()).map(u => u.userId));
      }
    });

    socket.on('webrtc-ice-candidate', (data) => {
      const { targetUserId, candidate } = data;
      console.log(`WebRTC ICE candidate from ${socket.id} to user ${targetUserId}`);
      console.log('ICE candidate data:', candidate);

      // Find the socket for the target user
      const targetSocket = Array.from(io.sockets.sockets.values()).find(s => {
        const userData = socketUsers.get(s.id);
        return userData && String(userData.userId) === String(targetUserId);
      });

      if (targetSocket) {
        console.log(`Found target socket ${targetSocket.id} for user ${targetUserId}`);
        targetSocket.emit('webrtc-ice-candidate', {
          targetUserId: socketUsers.get(socket.id)?.userId || socket.id,
          candidate
        });
      } else {
        console.error(`No socket found for user ${targetUserId}`);
        console.log('Available users:', Array.from(socketUsers.values()).map(u => u.userId));
      }
    });

    socket.on('user-mute-status', (data) => {
      const { roomId, isMuted } = data;
      console.log(`User ${socket.id} mute status: ${isMuted}`);
      // Broadcast mute status to all users in the room except sender
      socket.to(roomId).emit('user-mute-status', {
        userId: socket.id,
        isMuted
      });
    });

    socket.on('user-video-status', (data) => {
      const { roomId, isVideoOff } = data;
      console.log(`User ${socket.id} video status: ${isVideoOff}`);
      // Broadcast video status to all users in the room except sender
      socket.to(roomId).emit('user-video-status', {
        userId: socket.id,
        isVideoOff
      });
    });

    socket.on('disconnect', () => {
      console.log('User Disconnected:', socket.id);

      // Handle room cleanup on disconnect
      const userData = socketUsers.get(socket.id);
      if (userData) {
        const { userId, currentRoom } = userData;

        if (rooms.has(currentRoom)) {
          const roomUsers = rooms.get(currentRoom);
          roomUsers.delete(userId);

          // Send updated user list
          const userList = Array.from(roomUsers.values());
          io.to(currentRoom).emit('room-users', userList);

          // Notify others that user left
          socket.to(currentRoom).emit('user-left', userId);

          // Clean up empty rooms
          if (roomUsers.size === 0) {
            rooms.delete(currentRoom);
          }
        }

        // Remove from socket users
        socketUsers.delete(socket.id);
      }
    });
  });

  // Start the server
  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on port ${port}`);
console.log('> Socket.io server is running');

    });
});
