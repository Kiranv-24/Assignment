import React, { useState, useEffect } from 'react';
import { subscriptionsAPI, stocksAPI } from '../api';
import { Star, Plus, Trash2, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, RefreshCw } from 'lucide-react';

const SUPPORTED_STOCKS = ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];

const Subscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchSubscriptions();
    fetchStocks();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      const response = await subscriptionsAPI.get();
      setSubscriptions(response.data);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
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

  const initializeStocks = async () => {
    setInitializing(true);
    try {
      await stocksAPI.initialize();
      setMessage({ type: 'success', text: 'Stocks initialized successfully' });
      fetchStocks();
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to initialize stocks' });
    } finally {
      setInitializing(false);
    }
  };

  const handleSubscribe = async (symbol) => {
    try {
      await subscriptionsAPI.subscribe({ symbol });
      setMessage({ type: 'success', text: `Subscribed to ${symbol}` });
      fetchSubscriptions();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to subscribe' });
    }
  };

  const handleUnsubscribe = async (symbol) => {
    try {
      await subscriptionsAPI.unsubscribe(symbol);
      setMessage({ type: 'success', text: `Unsubscribed from ${symbol}` });
      fetchSubscriptions();
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to unsubscribe' });
    }
  };

  const availableStocks = stocks.filter(
    stock => !subscriptions.some(sub => sub.symbol === stock.symbol)
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white text-xl">Loading subscriptions...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Subscriptions</h1>
          <p className="text-slate-400">Manage your stock subscriptions</p>
        </div>
      </div>

      {message.text && (
        <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
          {message.text}
        </div>
      )}

      {/* Subscribed Stocks */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-4">Your Subscriptions</h2>
        {subscriptions.length === 0 ? (
          <div className="text-center py-12 bg-slate-800/50 backdrop-blur-lg rounded-xl border border-slate-700">
            <Star className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-400 mb-4">You haven't subscribed to any stocks yet</p>
            <p className="text-slate-500 text-sm">Subscribe to stocks to see real-time price updates on your dashboard</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subscriptions.map((item) => {
              const stock = stocks.find(s => s.symbol === item.symbol);
              return (
                <div key={item.symbol} className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-blue-500 shadow-lg shadow-blue-500/20">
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
                      onClick={() => handleUnsubscribe(item.symbol)}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {stock && (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-white">${stock.price.toFixed(2)}</p>
                        <div className={`flex items-center space-x-1 ${stock.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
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
                      <div className={`p-3 rounded-lg ${stock.change >= 0 ? 'bg-green-600/20' : 'bg-red-600/20'}`}>
                        {stock.change >= 0 ? (
                          <TrendingUp className="w-6 h-6 text-green-400" />
                        ) : (
                          <TrendingDown className="w-6 h-6 text-red-400" />
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Available Stocks */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Available Stocks</h2>
          {stocks.length === 0 && (
            <button
              onClick={initializeStocks}
              disabled={initializing}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${initializing ? 'animate-spin' : ''}`} />
              <span>{initializing ? 'Initializing...' : 'Initialize Stocks'}</span>
            </button>
          )}
        </div>
        
        {stocks.length === 0 ? (
          <div className="text-center py-12 bg-slate-800/50 backdrop-blur-lg rounded-xl border border-slate-700">
            <TrendingUp className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-400 mb-4">No stocks available in database</p>
            <button
              onClick={initializeStocks}
              disabled={initializing}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 font-semibold"
            >
              {initializing ? 'Initializing...' : 'Initialize Supported Stocks'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableStocks.map((stock) => (
              <div key={stock.symbol} className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition-all">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="bg-slate-700/50 p-2 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{stock.symbol}</p>
                    <p className="text-sm text-slate-400">{stock.name}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-2xl font-bold text-white">${stock.price.toFixed(2)}</p>
                    <div className={`flex items-center space-x-1 ${stock.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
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

                <button
                  onClick={() => handleSubscribe(stock.symbol)}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-semibold"
                >
                  Subscribe
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="mt-8 bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-4">About Subscriptions</h2>
        <div className="space-y-2 text-slate-300">
          <p>• <strong>Supported Stocks:</strong> {SUPPORTED_STOCKS.join(', ')}</p>
          <p>• <strong>Real-time Updates:</strong> Subscribed stocks will show real-time price updates on your dashboard</p>
          <p>• <strong>Multi-user:</strong> Different users can subscribe to different stocks and see their own dashboard</p>
          <p>• <strong>Price Updates:</strong> Prices update every second using random price generation</p>
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;
