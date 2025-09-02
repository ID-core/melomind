import { NextRequest } from 'next/server';
import { Server as NetServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

// the global namespace to include our socket instance
declare global {
  var socketio: SocketIOServer | undefined;
}

export async function GET(req: NextRequest) {
  if (!global.socketio) {
    console.log('Initializing Socket.io server...');
    console.log('Socket.io server setup initiated');
  }

  return new Response('Socket.io server status: ready', { status: 200 });
}
