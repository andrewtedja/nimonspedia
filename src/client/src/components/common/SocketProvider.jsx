import React, { useEffect, useState } from 'react';
import { socket } from '@/lib/socket';
import { SocketContext } from '@/contexts/SocketContext';

export const SocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(socket.connected);

  useEffect(() => {
    //setup event listeners untuk
    const onConnect = () => {
      setIsConnected(true);
      console.log('Socket Connected:', socket.id);
    };

    const onDisconnect = () => {
      setIsConnected(false);
      console.log('Socket Disconnected');
    };

    const onConnectError = (err) => {
      console.error(' Socket Connection Error:', err.message);
      // TODO: handle error 401, session habis
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);

    socket.connect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.disconnect(); // Putuskan koneksi
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};