const { Server } = require('socket.io');

let io = null;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', // Allow frontend connection
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    // Join station-specific room for real-time slot updates
    socket.on('join_station', (stationId) => {
      const room = `station_${stationId}`;
      socket.join(room);
      console.log(`[Socket.io] Socket ${socket.id} joined room: ${room}`);
    });

    // Leave station room
    socket.on('leave_station', (stationId) => {
      const room = `station_${stationId}`;
      socket.leave(room);
      console.log(`[Socket.io] Socket ${socket.id} left room: ${room}`);
    });

    // Join user notification room
    socket.on('join_user', (userId) => {
      const room = `user_${userId}`;
      socket.join(room);
      console.log(`[Socket.io] User ${userId} joined room: ${room}`);
    });

    // Join admin broadcast room
    socket.on('join_admin', () => {
      socket.join('admin_room');
      console.log(`[Socket.io] Admin joined admin_room`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    console.warn('[Socket.io Warning] IO instance requested before initialization');
  }
  return io;
};

// Broadcast slot status update to users viewing that station
const broadcastSlotUpdate = (stationId, slotData) => {
  if (io) {
    io.to(`station_${stationId}`).emit('slot_updated', slotData);
    io.emit('global_slot_activity', { stationId, slotData });
  }
};

// Broadcast station port change
const broadcastStationUpdate = (stationId, stationData) => {
  if (io) {
    io.emit('station_updated', { stationId, ...stationData });
  }
};

// Broadcast personal notification to specific user
const sendUserNotification = (userId, notification) => {
  if (io) {
    io.to(`user_${userId}`).emit('notification', notification);
  }
};

// Broadcast update to admin room
const broadcastAdminUpdate = (event, data) => {
  if (io) {
    io.to('admin_room').emit(event, data);
  }
};

module.exports = {
  initSocket,
  getIO,
  broadcastSlotUpdate,
  broadcastStationUpdate,
  sendUserNotification,
  broadcastAdminUpdate
};
