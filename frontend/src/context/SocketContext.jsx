import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../utils/constants';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [lastSlotEvent, setLastSlotEvent] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const socketInstance = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnectionAttempts: 5
    });

    socketInstance.on('connect', () => {
      console.log('[Socket] Connected to backend server:', socketInstance.id);
      setConnected(true);

      // Join personal notification channel
      if (user?._id || user?.id) {
        socketInstance.emit('join_user', user._id || user.id);
      }

      if (user?.role === 'admin') {
        socketInstance.emit('join_admin');
      }
    });

    socketInstance.on('disconnect', () => {
      console.log('[Socket] Disconnected from server');
      setConnected(false);
    });

    // Listen for slot updates
    socketInstance.on('slot_updated', (slotData) => {
      console.log('[Socket] Real-time slot status update received:', slotData);
      setLastSlotEvent(slotData);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [user]);

  const joinStation = (stationId) => {
    if (socket && connected) {
      socket.emit('join_station', stationId);
    }
  };

  const leaveStation = (stationId) => {
    if (socket && connected) {
      socket.emit('leave_station', stationId);
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        lastSlotEvent,
        joinStation,
        leaveStation
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
