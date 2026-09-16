require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { initSocket } = require('./config/socket');

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Create HTTP Server & attach Socket.io
const server = http.createServer(app);
const io = initSocket(server);

server.listen(PORT, () => {
  console.log('====================================================');
  console.log(`🚀 EV Charging Scheduler Backend running on port ${PORT}`);
  console.log(`🔌 REST API: http://localhost:${PORT}/api`);
  console.log(`⚡ WebSocket: ws://localhost:${PORT}`);
  console.log('====================================================');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`[Unhandled Rejection] ${err.message}`);
});

module.exports = server;
