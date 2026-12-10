import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from '../constants/config';

let socket: Socket | null = null;

export function connectRealtime() {
  if (socket) return socket;

  const normalized = API_BASE_URL.replace('/api', '');
  socket = io(normalized, {
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000
  });

  return socket;
}

export function disconnectRealtime() {
  socket?.disconnect();
  socket = null;
}
