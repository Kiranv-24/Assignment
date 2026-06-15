const express = require('express');
const Portfolio = require('../models/Portfolio');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Stock = require('../models/Stock');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user's portfolio
router.get('/', auth, async (req, res) => {
  try {
    const portfolio = await Portfolio.find({ userId: req.user._id });
    res.json(portfolio);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get portfolio summary
router.get('/summary', auth, async (req, res) => {
  try {
    const portfolio = await Portfolio.find({ userId: req.user._id });
    const totalValue = portfolio.reduce((sum, item) => sum + item.totalValue, 0);
    const totalCost = portfolio.reduce((sum, item) => sum + (item.shares * item.averagePrice), 0);
    const totalProfitLoss = totalValue - totalCost;
    const totalProfitLossPercent = totalCost > 0 ? ((totalProfitLoss / totalCost) * 100) : 0;

    res.json({
      totalValue,
      totalCost,
      totalProfitLoss,
      totalProfitLossPercent,
      holdings: portfolio.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Buy stock
router.post('/buy', auth, async (req, res) => {
  try {
    const { symbol, shares } = req.body;

    if (!symbol || !shares || shares <= 0) {
      return res.status(400).json({ message: 'Invalid request' });
    }

    // Get stock info
    const stock = await Stock.findOne({ symbol: symbol.toUpperCase() });
    if (!stock) {
      return res.status(404).json({ message: 'Stock not found' });
    }

    const totalCost = stock.price * shares;

    // Check user balance
    if (req.user.balance < totalCost) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Update user balance
    await User.findByIdAndUpdate(req.user._id, { $inc: { balance: -totalCost } });

    // Update or create portfolio entry
    const existingPortfolio = await Portfolio.findOne({ userId: req.user._id, symbol: stock.symbol });
    
    if (existingPortfolio) {
      const newShares = existingPortfolio.shares + shares;
      const newAveragePrice = ((existingPortfolio.averagePrice * existingPortfolio.shares) + (stock.price * shares)) / newShares;
      
      await Portfolio.findByIdAndUpdate(existingPortfolio._id, {
        shares: newShares,
        averagePrice: newAveragePrice,
        currentPrice: stock.price,
        totalValue: newShares * stock.price,
        profitLoss: (newShares * stock.price) - (newShares * newAveragePrice),
        profitLossPercent: ((stock.price - newAveragePrice) / newAveragePrice) * 100,
        updatedAt: Date.now()
      });
    } else {
      await Portfolio.create({
        userId: req.user._id,
        symbol: stock.symbol,
        name: stock.name,
        shares,
        averagePrice: stock.price,
        currentPrice: stock.price,
        totalValue: shares * stock.price,
        profitLoss: 0,
        profitLossPercent: 0
      });
    }

    // Create transaction record
    await Transaction.create({
      userId: req.user._id,
      symbol: stock.symbol,
      name: stock.name,
      type: 'BUY',
      shares,
      price: stock.price,
      total: totalCost
    });

    // Get updated user
    const updatedUser = await User.findById(req.user._id);

    res.json({
      message: 'Stock purchased successfully',
      balance: updatedUser.balance,
      totalCost
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Sell stock
router.post('/sell', auth, async (req, res) => {
  try {
    const { symbol, shares } = req.body;

    if (!symbol || !shares || shares <= 0) {
      return res.status(400).json({ message: 'Invalid request' });
    }

    // Get portfolio entry
    const portfolio = await Portfolio.findOne({ userId: req.user._id, symbol: symbol.toUpperCase() });
    if (!portfolio) {
      return res.status(404).json({ message: 'Stock not in portfolio' });
    }

    if (portfolio.shares < shares) {
      return res.status(400).json({ message: 'Insufficient shares' });
    }

    // Get current stock price
    const stock = await Stock.findOne({ symbol: symbol.toUpperCase() });
    if (!stock) {
      return res.status(404).json({ message: 'Stock not found' });
    }

    const totalRevenue = stock.price * shares;

    // Update user balance
    await User.findByIdAndUpdate(req.user._id, { $inc: { balance: totalRevenue } });

    // Update portfolio
    if (portfolio.shares === shares) {
      await Portfolio.findByIdAndDelete(portfolio._id);
    } else {
      const newShares = portfolio.shares - shares;
      await Portfolio.findByIdAndUpdate(portfolio._id, {
        shares: newShares,
        currentPrice: stock.price,
        totalValue: newShares * stock.price,
        profitLoss: (newShares * stock.price) - (newShares * portfolio.averagePrice),
        profitLossPercent: ((stock.price - portfolio.averagePrice) / portfolio.averagePrice) * 100,
        updatedAt: Date.now()
      });
    }

    // Create transaction record
    await Transaction.create({
      userId: req.user._id,
      symbol: stock.symbol,
      name: stock.name,
      type: 'SELL',
      shares,
      price: stock.price,
      total: totalRevenue
    });

    // Get updated user
    const updatedUser = await User.findById(req.user._id);

    res.json({
      message: 'Stock sold successfully',
      balance: updatedUser.balance,
      totalRevenue
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
