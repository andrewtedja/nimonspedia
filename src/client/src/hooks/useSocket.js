import { useContext, useEffect, useRef } from 'react';
import { SocketContext } from '@/contexts/SocketContext';

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const useSocketEvent = (eventName, handler) => {
  const { socket } = useSocket();

  // pake ref biar gak terjadi re-subscribe yang tidak perlu saat component re-render.
  const savedHandler = useRef();

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const eventListener = (...args) => savedHandler.current(...args);

    socket.on(eventName, eventListener);

    return () => {
      socket.off(eventName, eventListener);
    };
  }, [eventName, socket]);
};