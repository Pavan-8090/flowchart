const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const flowchartRoutes = require('./routes/flowchartRoutes');
const exportRoutes = require('./routes/exportRoutes');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/flowcharts', flowchartRoutes);
app.use('/api/export', exportRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

// Socket.io for real-time collaboration
const activeUsers = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-flowchart', (flowchartId) => {
    socket.join(flowchartId);
    activeUsers.set(socket.id, flowchartId);
    io.to(flowchartId).emit('user-joined', socket.id);
  });

  socket.on('flowchart-update', (data) => {
    socket.to(data.flowchartId).emit('flowchart-updated', data);
  });

  socket.on('cursor-move', (data) => {
    socket.to(data.flowchartId).emit('cursor-moved', {
      userId: socket.id,
      ...data,
    });
  });

  socket.on('disconnect', () => {
    const flowchartId = activeUsers.get(socket.id);
    if (flowchartId) {
      socket.to(flowchartId).emit('user-left', socket.id);
      activeUsers.delete(socket.id);
    }
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

