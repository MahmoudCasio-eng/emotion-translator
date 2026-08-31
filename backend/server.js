const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const http = require('http');
const socketIo = require('socket.io');

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/user', require('./routes/userRoutes'));
app.use('/api/restaurant', require('./routes/restaurantRoutes'));
app.use('/api/delivery', require('./routes/deliveryRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Socket.io for real-time updates
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  // Join room based on user role and ID
  socket.on('joinRoom', ({ userId, role }) => {
    socket.join(`user-${userId}`);
    socket.join(`role-${role}`);
    console.log(`User ${userId} joined as ${role}`);
  });
  
  // Order status updates
  socket.on('orderStatusUpdate', (data) => {
    io.to(`order-${data.orderId}`).emit('orderStatusUpdated', data);
    io.to(`restaurant-${data.restaurantId}`).emit('orderUpdated', data);
    io.to(`user-${data.userId}`).emit('orderUpdated', data);
    io.to(`delivery-${data.deliveryId}`).emit('orderUpdated', data);
  });
  
  // New order notifications
  socket.on('newOrder', (data) => {
    io.to(`restaurant-${data.restaurantId}`).emit('newOrder', data);
  });
  
  // Delivery availability updates
  socket.on('deliveryAvailable', (data) => {
    io.to('role-restaurant').emit('deliveryAvailable', data);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Socket.io running on port ${PORT}`);
});

module.exports = { app, io };
