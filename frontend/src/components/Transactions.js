import React, { useState, useEffect } from 'react';
import { transactionsAPI } from '../api';
import { ArrowUpRight, ArrowDownLeft, Calendar, RefreshCw } from 'lucide-react';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await transactionsAPI.get();
      setTransactions(response.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white text-xl">Loading transactions...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Transaction History</h1>
          <p className="text-slate-400">View your trading history</p>
        </div>
        <button
          onClick={fetchTransactions}
          className="flex items-center space-x-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400 mb-4">No transactions yet</p>
            <a href="/trading" className="text-blue-400 hover:text-blue-300 font-medium">
              Start Trading →
            </a>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-700">
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Stock</th>
                  <th className="pb-3">Shares</th>
                  <th className="pb-3">Price</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction._id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                    <td className="py-4">
                      <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full ${
                        transaction.type === 'BUY' 
                          ? 'bg-green-600/20 text-green-400' 
                          : 'bg-red-600/20 text-red-400'
                      }`}>
                        {transaction.type === 'BUY' ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <ArrowDownLeft className="w-4 h-4" />
                        )}
                        <span className="font-semibold">{transaction.type}</span>
                      </div>
                    </td>
                    <td className="py-4">
                      <p className="font-semibold text-white">{transaction.symbol}</p>
                      <p className="text-sm text-slate-400">{transaction.name}</p>
                    </td>
                    <td className="py-4 text-white">{transaction.shares}</td>
                    <td className="py-4 text-white">${transaction.price.toFixed(2)}</td>
                    <td className={`py-4 font-semibold ${transaction.type === 'BUY' ? 'text-red-400' : 'text-green-400'}`}>
                      ${transaction.total.toFixed(2)}
                    </td>
                    <td className="py-4">
                      <div className="flex items-center space-x-2 text-slate-400">
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm">{formatDate(transaction.createdAt)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary Stats */}
      {transactions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
            <p className="text-slate-400 text-sm mb-2">Total Transactions</p>
            <p className="text-2xl font-bold text-white">{transactions.length}</p>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
            <p className="text-slate-400 text-sm mb-2">Total Buy Orders</p>
            <p className="text-2xl font-bold text-green-400">
              {transactions.filter(t => t.type === 'BUY').length}
            </p>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
            <p className="text-slate-400 text-sm mb-2">Total Sell Orders</p>
            <p className="text-2xl font-bold text-red-400">
              {transactions.filter(t => t.type === 'SELL').length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
