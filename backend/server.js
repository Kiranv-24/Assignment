const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/stock-broker', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB Connected Successfully'))
.catch(err => console.log('MongoDB Connection Error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/stocks', require('./routes/stocks'));
app.use('/api/portfolio', require('./routes/portfolio'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/subscriptions', require('./routes/watchlist'));

// Default Route
app.get('/', (req, res) => {
  res.json({ message: 'Stock Broker API is running' });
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
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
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
    console.log('Stock prices updated at:', new Date().toISOString());
  } catch (error) {
    console.error('Error updating stock prices:', error);
  }
}

// Start price updates every second
setInterval(updateStockPrices, 1000);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
