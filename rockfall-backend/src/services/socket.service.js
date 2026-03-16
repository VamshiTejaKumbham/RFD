let io = null;

const initializeSocket = (socketIO) => {
  io = socketIO;

  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Store user ID with socket
    socket.on('authenticate', (userId) => {
      socket.userId = userId;
      socket.join(`user_${userId}`);
      console.log(`User ${userId} authenticated on socket ${socket.id}`);
    });

    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  });
};

// Broadcast risk update to all connected clients
const broadcastRiskUpdate = (zone) => {
  if (io) {
    io.emit('risk_update', zone);
    console.log(`Risk update broadcasted for zone: ${zone.zoneName}`);
  }
};

// Broadcast alert to specific users
const broadcastAlert = (alert) => {
  if (!io) return [];

  const delivered = [];

  alert.targetUserIds.forEach((userId) => {
    io.to(`user_${userId}`).emit('new_alert', alert);
    delivered.push(userId);
  });

  console.log(`Alert broadcasted to ${delivered.length} users`);
  return delivered;
};

module.exports = { 
  initializeSocket, 
  broadcastRiskUpdate, 
  broadcastAlert 
};