import React, { useState, useEffect } from 'react';
import { portfolioAPI, stocksAPI } from '../api';
import { TrendingUp, TrendingDown, DollarSign, RefreshCw } from 'lucide-react';

const Portfolio = () => {
  const [portfolio, setPortfolio] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [portfolioRes, summaryRes] = await Promise.all([
        portfolioAPI.get(),
        portfolioAPI.getSummary()
      ]);
      setPortfolio(portfolioRes.data);
      setSummary(summaryRes.data);
    } catch (error) {
      console.error('Error fetching portfolio:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white text-xl">Loading portfolio...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Portfolio</h1>
          <p className="text-slate-400">Track your investments and performance</p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center space-x-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-blue-600/20 p-3 rounded-lg">
              <DollarSign className="w-6 h-6 text-blue-400" />
            </div>
            <p className="text-slate-400 text-sm">Total Value</p>
          </div>
          <p className="text-2xl font-bold text-white">${summary?.totalValue?.toLocaleString() || 0}</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-slate-600/20 p-3 rounded-lg">
              <DollarSign className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-slate-400 text-sm">Total Cost</p>
          </div>
          <p className="text-2xl font-bold text-white">${summary?.totalCost?.toLocaleString() || 0}</p>
        </div>

        <div className={`bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700`}>
          <div className="flex items-center space-x-3 mb-4">
            <div className={`${summary?.totalProfitLoss >= 0 ? 'bg-green-600/20' : 'bg-red-600/20'} p-3 rounded-lg`}>
              {summary?.totalProfitLoss >= 0 ? (
                <TrendingUp className="w-6 h-6 text-green-400" />
              ) : (
                <TrendingDown className="w-6 h-6 text-red-400" />
              )}
            </div>
            <p className="text-slate-400 text-sm">Total P/L</p>
          </div>
          <p className={`text-2xl font-bold ${summary?.totalProfitLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            ${summary?.totalProfitLoss?.toLocaleString() || 0}
          </p>
        </div>

        <div className={`bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700`}>
          <div className="flex items-center space-x-3 mb-4">
            <div className={`${summary?.totalProfitLossPercent >= 0 ? 'bg-green-600/20' : 'bg-red-600/20'} p-3 rounded-lg`}>
              {summary?.totalProfitLossPercent >= 0 ? (
                <TrendingUp className="w-6 h-6 text-green-400" />
              ) : (
                <TrendingDown className="w-6 h-6 text-red-400" />
              )}
            </div>
            <p className="text-slate-400 text-sm">P/L %</p>
          </div>
          <p className={`text-2xl font-bold ${summary?.totalProfitLossPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {summary?.totalProfitLossPercent?.toFixed(2) || 0}%
          </p>
        </div>
      </div>

      {/* Portfolio Table */}
      <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-4">Holdings</h2>
        {portfolio.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400 mb-4">You don't have any holdings yet.</p>
            <a href="/trading" className="text-blue-400 hover:text-blue-300 font-medium">
              Start Trading →
            </a>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-700">
                  <th className="pb-3">Stock</th>
                  <th className="pb-3">Shares</th>
                  <th className="pb-3">Avg Price</th>
                  <th className="pb-3">Current Price</th>
                  <th className="pb-3">Total Value</th>
                  <th className="pb-3">Cost Basis</th>
                  <th className="pb-3">P/L</th>
                  <th className="pb-3">P/L %</th>
                </tr>
              </thead>
              <tbody>
                {portfolio.map((item) => (
                  <tr key={item.symbol} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                    <td className="py-4">
                      <p className="font-semibold text-white">{item.symbol}</p>
                      <p className="text-sm text-slate-400">{item.name}</p>
                    </td>
                    <td className="py-4 text-white">{item.shares}</td>
                    <td className="py-4 text-white">${item.averagePrice.toFixed(2)}</td>
                    <td className="py-4 text-white">${item.currentPrice.toFixed(2)}</td>
                    <td className="py-4 text-white font-semibold">${item.totalValue.toFixed(2)}</td>
                    <td className="py-4 text-white">${(item.shares * item.averagePrice).toFixed(2)}</td>
                    <td className={`py-4 font-semibold ${item.profitLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {item.profitLoss >= 0 ? '+' : ''}${item.profitLoss.toFixed(2)}
                    </td>
                    <td className={`py-4 font-semibold ${item.profitLossPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {item.profitLossPercent >= 0 ? '+' : ''}{item.profitLossPercent.toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Portfolio;
