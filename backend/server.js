const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');
const helmet = require('helmet');

dotenv.config();

const app = express();
const server = http.createServer(app);

// Socket.io configuration
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// MongoDB Connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/stock-broker');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

connectDB();

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/stocks', require('./routes/stocks'));
app.use('/api/portfolio', require('./routes/portfolio'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/subscriptions', require('./routes/watchlist'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Default Route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Stock Broker API is running',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      api: '/api'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('subscribe_stocks', async (userId) => {
    try {
      const Subscription = require('./models/Watchlist');
      const Stock = require('./models/Stock');
      
      // Get user's subscriptions
      const subscriptions = await Subscription.find({ userId });
      const symbols = subscriptions.map(s => s.symbol);
      
      // Get current stock prices
      const stocks = await Stock.find({ symbol: { $in: symbols } });
      
      // Join room for this user
      socket.join(`user_${userId}`);
      
      // Send initial data
      socket.emit('stock_update', stocks);
    } catch (error) {
      console.error('Error handling subscription:', error);
      socket.emit('error', { message: 'Failed to subscribe to stocks' });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });

  socket.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

// Random price generator - updates every second
const Stock = require('./models/Stock');
const SUPPORTED_STOCKS = ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];

async function updateStockPrices() {
  try {
    const stocks = await Stock.find({ symbol: { $in: SUPPORTED_STOCKS } });
    
    for (const stock of stocks) {
      // Generate random price change between -2% and +2%
      const changePercent = (Math.random() * 4) - 2;
      const newPrice = stock.price * (1 + changePercent / 100);
      
      // Update stock
      stock.previousPrice = stock.price;
      stock.price = newPrice;
      stock.change = newPrice - stock.previousPrice;
      stock.changePercent = changePercent;
      stock.lastUpdate = new Date();
      
      await stock.save();
    }
    
    // Broadcast updated prices to all connected clients
    io.emit('stock_update', stocks);
    if (process.env.NODE_ENV === 'development') {
      console.log('Stock prices updated at:', new Date().toISOString());
    }
  } catch (error) {
    console.error('Error updating stock prices:', error);
  }
}

// Start price updates every second
setInterval(updateStockPrices, 1000);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`));
