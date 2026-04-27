// c:\Users\hp\Desktop\S2creation\backend\sockets\socketHandler.js
const socketIo = require('socket.io');

exports.initializeSocket = (server) => {
  const io = socketIo(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join a conversation room
    socket.on('join_room', (roomId) => {
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined room ${roomId}`);
    });

    // Handle sending message
    socket.on('send_message', (data) => {
      // Broadcast to everyone in the room except sender
      socket.to(data.roomId).emit('message_received', data.message);
      
      // Emit notification to specific user (can be extended with user mapping)
      io.emit('new_notification', { userId: data.receiverId, type: 'message' });
    });

    // Handle typing indicator
    socket.on('typing', (data) => {
      socket.to(data.roomId).emit('user_typing', { userId: data.userId, isTyping: data.isTyping });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};
