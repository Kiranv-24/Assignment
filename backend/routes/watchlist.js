const express = require('express');
const Subscription = require('../models/Watchlist');
const Stock = require('../models/Stock');
const auth = require('../middleware/auth');

const router = express.Router();

const SUPPORTED_STOCKS = ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];

router.get('/', auth, async (req, res) => {
  try {
    const subscriptions = await Subscription.find({ userId: req.user._id }).sort({ subscribedAt: -1 });
    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});


router.post('/subscribe', auth, async (req, res) => {
  try {
    const { symbol } = req.body;

    if (!symbol) {
      return res.status(400).json({ message: 'Symbol is required' });
    }

    const symbolUpper = symbol.toUpperCase();

    if (!SUPPORTED_STOCKS.includes(symbolUpper)) {
      return res.status(400).json({ message: 'Stock not supported. Supported stocks: ' + SUPPORTED_STOCKS.join(', ') });
    }

    
    const existing = await Subscription.findOne({ 
      userId: req.user._id, 
      symbol: symbolUpper 
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Already subscribed to this stock' });
    }

    // Get stock info
    const stock = await Stock.findOne({ symbol: symbolUpper });
    if (!stock) {
      return res.status(404).json({ message: 'Stock not found' });
    }

    // Add subscription
    const subscription = await Subscription.create({
      userId: req.user._id,
      symbol: stock.symbol,
      name: stock.name
    });

    res.json(subscription);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Unsubscribe from a stock
router.delete('/unsubscribe/:symbol', auth, async (req, res) => {
  try {
    const result = await Subscription.findOneAndDelete({ 
      userId: req.user._id, 
      symbol: req.params.symbol.toUpperCase() 
    });
    
    if (!result) {
      return res.status(404).json({ message: 'Not subscribed to this stock' });
    }
    
    res.json({ message: 'Unsubscribed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
