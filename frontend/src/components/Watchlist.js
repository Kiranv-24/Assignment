import React, { useState, useEffect } from 'react';
import { watchlistAPI, stocksAPI } from '../api';
import { Star, Plus, Trash2, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Search } from 'lucide-react';

const Watchlist = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchWatchlist();
    fetchStocks();
  }, []);

  const fetchWatchlist = async () => {
    try {
      const response = await watchlistAPI.get();
      setWatchlist(response.data);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStocks = async () => {
    try {
      const response = await stocksAPI.getAll();
      setStocks(response.data);
    } catch (error) {
      console.error('Error fetching stocks:', error);
    }
  };

  const handleAddToWatchlist = async (symbol) => {
    try {
      await watchlistAPI.add({ symbol });
      setMessage({ type: 'success', text: 'Stock added to watchlist' });
      fetchWatchlist();
      setShowAddModal(false);
      setSearchTerm('');
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to add stock' });
    }
  };

  const handleRemoveFromWatchlist = async (symbol) => {
    try {
      await watchlistAPI.remove(symbol);
      setMessage({ type: 'success', text: 'Stock removed from watchlist' });
      fetchWatchlist();
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to remove stock' });
    }
  };

  const filteredStocks = stocks.filter(stock =>
    !watchlist.some(w => w.symbol === stock.symbol) &&
    (stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
     stock.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white text-xl">Loading watchlist...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Watchlist</h1>
          <p className="text-slate-400">Track your favorite stocks</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Stock</span>
        </button>
      </div>

      {message.text && (
        <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
          {message.text}
        </div>
      )}

      {/* Watchlist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {watchlist.map((item) => (
          <div key={item.symbol} className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-600/20 p-2 rounded-lg">
                  <Star className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="font-semibold text-white">{item.symbol}</p>
                  <p className="text-sm text-slate-400">{item.name}</p>
                </div>
              </div>
              <button
                onClick={() => handleRemoveFromWatchlist(item.symbol)}
                className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-white">${item.price.toFixed(2)}</p>
                <div className={`flex items-center space-x-1 ${item.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {item.change >= 0 ? (
                    <ArrowUpRight className="w-4 h-4" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4" />
                  )}
                  <span className="text-sm">
                    {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)} ({item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%)
                  </span>
                </div>
              </div>
              <div className={`p-3 rounded-lg ${item.change >= 0 ? 'bg-green-600/20' : 'bg-red-600/20'}`}>
                {item.change >= 0 ? (
                  <TrendingUp className="w-6 h-6 text-green-400" />
                ) : (
                  <TrendingDown className="w-6 h-6 text-red-400" />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {watchlist.length === 0 && (
        <div className="text-center py-12">
          <Star className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-400 mb-4">Your watchlist is empty</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="text-blue-400 hover:text-blue-300 font-medium"
          >
            Add stocks to your watchlist →
          </button>
        </div>
      )}

      {/* Add Stock Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Add Stock to Watchlist</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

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

            <div className="max-h-64 overflow-y-auto space-y-2">
              {filteredStocks.map((stock) => (
                <button
                  key={stock.symbol}
                  onClick={() => handleAddToWatchlist(stock.symbol)}
                  className="w-full p-3 bg-slate-700/30 hover:bg-slate-700/50 rounded-lg text-left transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white">{stock.symbol}</p>
                      <p className="text-sm text-slate-400">{stock.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-white">${stock.price.toFixed(2)}</p>
                      <p className={`text-sm ${stock.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}%
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {filteredStocks.length === 0 && searchTerm && (
              <p className="text-slate-400 text-center py-4">No stocks found</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Watchlist;
