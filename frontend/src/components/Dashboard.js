import React, { useState, useEffect } from 'react';
import { stocksAPI, subscriptionsAPI, getSocket } from '../api';
import { TrendingUp, ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';

const SUPPORTED_STOCKS = ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];

const Dashboard = ({ user }) => {
  const [stocks, setStocks] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    fetchInitialData();
    setupWebSocket();
  }, [user]);

  const fetchInitialData = async () => {
    try {
      const [stocksRes, subscriptionsRes] = await Promise.all([
        stocksAPI.getAll(),
        subscriptionsAPI.get()
      ]);
      setStocks(stocksRes.data);
      setSubscriptions(subscriptionsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching initial data:', error);
      setLoading(false);
    }
  };

  const setupWebSocket = () => {
    const socket = getSocket();
    if (socket) {
      socket.on('stock_update', (updatedStocks) => {
        setStocks(updatedStocks);
        setLastUpdate(new Date());
      });
    }
  };

  const isSubscribed = (symbol) => {
    return subscriptions.some(sub => sub.symbol === symbol);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Stock Dashboard</h1>
        <p className="text-slate-400">Real-time stock prices for subscribed stocks</p>
        {lastUpdate && (
          <div className="flex items-center space-x-2 text-slate-400 text-sm mt-2">
            <Clock className="w-4 h-4" />
            <span>Last updated: {lastUpdate.toLocaleTimeString()}</span>
          </div>
        )}
      </div>

      {/* Supported Stocks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {stocks.map((stock) => (
          <div
            key={stock.symbol}
            className={`bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border transition-all ${
              isSubscribed(stock.symbol)
                ? 'border-blue-500 shadow-lg shadow-blue-500/20'
                : 'border-slate-700 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${isSubscribed(stock.symbol) ? 'bg-blue-600/20' : 'bg-slate-700/50'}`}>
                <TrendingUp className={`w-6 h-6 ${isSubscribed(stock.symbol) ? 'text-blue-400' : 'text-slate-400'}`} />
              </div>
              {isSubscribed(stock.symbol) && (
                <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded-full">Subscribed</span>
              )}
            </div>

            <div className="mb-4">
              <p className="text-2xl font-bold text-white mb-1">{stock.symbol}</p>
              <p className="text-sm text-slate-400">{stock.name}</p>
            </div>

            <div className="mb-4">
              <p className="text-3xl font-bold text-white">${stock.price.toFixed(2)}</p>
              <div className={`flex items-center space-x-1 ${stock.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {stock.change >= 0 ? (
                  <ArrowUpRight className="w-4 h-4" />
                ) : (
                  <ArrowDownRight className="w-4 h-4" />
                )}
                <span className="text-sm font-semibold">
                  {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)} ({stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>

            <div className="text-xs text-slate-400">
              Price updates every second
            </div>
          </div>
        ))}
      </div>

      {/* Info Section */}
      <div className="mt-8 bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-4">About This Dashboard</h2>
        <div className="space-y-2 text-slate-300">
          <p>• <strong>Supported Stocks:</strong> {SUPPORTED_STOCKS.join(', ')}</p>
          <p>• <strong>Real-time Updates:</strong> Stock prices update every second using random price generation</p>
          <p>• <strong>Subscriptions:</strong> Subscribe to stocks you want to track on the Subscriptions page</p>
          <p>• <strong>Multi-user Support:</strong> Multiple users can subscribe to different stocks and see real-time updates</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
