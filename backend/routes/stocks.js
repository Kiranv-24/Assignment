const express = require('express');
const Stock = require('../models/Stock');
const auth = require('../middleware/auth');

const router = express.Router();


const SUPPORTED_STOCKS = ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];


router.get('/', async (req, res) => {
  try {
    const stocks = await Stock.find({ symbol: { $in: SUPPORTED_STOCKS } }).sort({ symbol: 1 });
    res.json(stocks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});


router.get('/:symbol', async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    if (!SUPPORTED_STOCKS.includes(symbol)) {
      return res.status(400).json({ message: 'Stock not supported. Supported stocks: ' + SUPPORTED_STOCKS.join(', ') });
    }
    const stock = await Stock.findOne({ symbol });
    if (!stock) {
      return res.status(404).json({ message: 'Stock not found' });
    }
    res.json(stock);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});


router.post('/initialize', async (req, res) => {
  try {
    const supportedStocks = [
      { symbol: 'GOOG', name: 'Alphabet Inc.', price: 141.80 },
      { symbol: 'TSLA', name: 'Tesla Inc.', price: 248.50 },
      { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 178.25 },
      { symbol: 'META', name: 'Meta Platforms Inc.', price: 505.75 },
      { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 875.30 }
    ];

    for (const stock of supportedStocks) {
      await Stock.findOneAndUpdate(
        { symbol: stock.symbol },
        { ...stock, previousPrice: stock.price, change: 0, changePercent: 0 },
        { upsert: true, new: true }
      );
    }

    res.json({ message: 'Supported stocks initialized successfully', stocks: SUPPORTED_STOCKS });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
