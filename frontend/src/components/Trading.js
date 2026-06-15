import React, { useState, useEffect } from 'react';
import { portfolioAPI, stocksAPI } from '../api';
import { Search, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const Trading = () => {
  const [stocks, setStocks] = useState([]);
  const [selectedStock, setSelectedStock] = useState(null);
  const [orderType, setOrderType] = useState('buy');
  const [shares, setShares] = useState('');
  const [userBalance, setUserBalance] = useState(100000);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchStocks();
    fetchUserBalance();
  }, []);

  const fetchStocks = async () => {
    try {
      const response = await stocksAPI.getAll();
      setStocks(response.data);
    } catch (error) {
      console.error('Error fetching stocks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBalance = async () => {
    try {
      const response = await portfolioAPI.getSummary();
      // We'll need to get the actual user balance from auth API
      // For now, using a placeholder
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const handleStockSelect = (stock) => {
    setSelectedStock(stock);
    setShares('');
    setMessage({ type: '', text: '' });
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStock || !shares || shares <= 0) {
      setMessage({ type: 'error', text: 'Please select a stock and enter valid shares' });
      return;
    }

    try {
      const sharesNum = parseInt(shares);
      if (orderType === 'buy') {
        await portfolioAPI.buy({ symbol: selectedStock.symbol, shares: sharesNum });
        setMessage({ type: 'success', text: `Successfully bought ${sharesNum} shares of ${selectedStock.symbol}` });
      } else {
        await portfolioAPI.sell({ symbol: selectedStock.symbol, shares: sharesNum });
        setMessage({ type: 'success', text: `Successfully sold ${sharesNum} shares of ${selectedStock.symbol}` });
      }
      setShares('');
      fetchUserBalance();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Order failed' });
    }
  };

  const estimatedTotal = selectedStock && shares ? (selectedStock.price * parseInt(shares)).toFixed(2) : 0;

  const filteredStocks = stocks.filter(stock =>
    stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
    stock.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white text-xl">Loading trading platform...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Trading</h1>
        <p className="text-slate-400">Buy and sell stocks in real-time</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stock List */}
        <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
          <div className="flex items-center space-x-2 mb-4">
            <Search className="w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search stocks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {filteredStocks.map((stock) => (
              <div
                key={stock.symbol}
                onClick={() => handleStockSelect(stock)}
                className={`p-4 rounded-lg cursor-pointer transition-all ${
                  selectedStock?.symbol === stock.symbol
                    ? 'bg-blue-600/30 border border-blue-500'
                    : 'bg-slate-700/30 hover:bg-slate-700/50 border border-transparent'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white">{stock.symbol}</p>
                    <p className="text-sm text-slate-400">{stock.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-white">${stock.price.toFixed(2)}</p>
                    <div className={`flex items-center justify-end space-x-1 ${stock.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {stock.change >= 0 ? (
                        <ArrowUpRight className="w-4 h-4" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4" />
                      )}
                      <span className="text-sm">
                        {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)} ({stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Panel */}
        <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
          <h2 className="text-xl font-bold text-white mb-6">Place Order</h2>

          {selectedStock ? (
            <>
              <div className="mb-6 p-4 bg-slate-700/30 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-400">Stock</span>
                  <span className="font-semibold text-white">{selectedStock.symbol}</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-400">Price</span>
                  <span className="font-semibold text-white">${selectedStock.price.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Change</span>
                  <span className={`font-semibold ${selectedStock.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {selectedStock.change >= 0 ? '+' : ''}{selectedStock.change.toFixed(2)} ({selectedStock.changePercent >= 0 ? '+' : ''}{selectedStock.changePercent.toFixed(2)}%)
                  </span>
                </div>
              </div>

              {/* Order Type Toggle */}
              <div className="flex mb-6 bg-slate-700/30 rounded-lg p-1">
                <button
                  onClick={() => setOrderType('buy')}
                  className={`flex-1 py-2 rounded-md transition-all ${
                    orderType === 'buy' ? 'bg-green-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Buy
                </button>
                <button
                  onClick={() => setOrderType('sell')}
                  className={`flex-1 py-2 rounded-md transition-all ${
                    orderType === 'sell' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Sell
                </button>
              </div>

              <form onSubmit={handleOrderSubmit} className="space-y-4">
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">Number of Shares</label>
                  <input
                    type="number"
                    value={shares}
                    onChange={(e) => setShares(e.target.value)}
                    min="1"
                    className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter shares"
                    required
                  />
                </div>

                <div className="p-4 bg-slate-700/30 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-400">Estimated Total</span>
                    <span className="font-semibold text-white">${estimatedTotal}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Available Balance</span>
                    <span className="font-semibold text-white">${userBalance.toLocaleString()}</span>
                  </div>
                </div>

                {message.text && (
                  <div className={`p-3 rounded-lg ${message.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {message.text}
                  </div>
                )}

                <button
                  type="submit"
                  className={`w-full py-3 rounded-lg font-semibold transition-all ${
                    orderType === 'buy'
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  {orderType === 'buy' ? 'Buy Shares' : 'Sell Shares'}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-12">
              <TrendingUp className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-400">Select a stock to start trading</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Trading;
