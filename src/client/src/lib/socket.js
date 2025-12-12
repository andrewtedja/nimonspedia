import { io } from 'socket.io-client';

// rerouted by nginx already
const SOCKET_URL = '/';

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  path: '/socket.io',
  transports: ['polling', 'websocket'], // fallback mechanism
  withCredentials: true, // for cookies
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});