const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  symbol: {
    type: String,
    required: true,
    uppercase: true
  },
  name: {
    type: String,
    required: true
  },
  subscribedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for user and symbol
subscriptionSchema.index({ userId: 1, symbol: 1 }, { unique: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);
