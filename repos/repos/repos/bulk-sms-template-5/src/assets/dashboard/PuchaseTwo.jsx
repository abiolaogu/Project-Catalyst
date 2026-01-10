
import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import PendingRequest from './components/PendingRequest';
import { api } from '../../utils/api';

import History from './components/History';
const PurchaseTwo = () => {
 

  const [showHistory, setShowHistory] = useState(false);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);



  const handlePurchase = async () => {
    const numericAmount = parseFloat(amount); // Convert amount to number

    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid positive amount');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.post('/topup/initialize', { amount: numericAmount }); // Send numeric amount
      const data = await response.json();

      if (data.authorization_url) {
        window.location.href = data.authorization_url; // Redirect to payment gateway
      } else {
        setError('Failed to initialize payment');
      }
    } catch (err) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-2 sm:p-4">
    {/* Header */}
    
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4">
      
    </div>

    <div className="max-w-3xl mx-auto p-6">
      <div className="text-center mb-8">
       
        <div className="flex justify-center gap-4">
          <button
            className="px-4 py-2 rounded-md transition-colors bg-primary hover:bg-[#2a572a] text-white"
            onClick={() => setShowHistory(false)}
          >
            Purchase  SMS
          </button>
          <button
            className="px-4 py-2 rounded-md transition-colors bg-[#CAF4A2] hover:bg-primary text-white"
            onClick={() => setShowHistory(true)}
          >
            History
          </button>
        </div>
      </div>

      {showHistory ? (
        <History />
      ) : (
        <div className="w-full max-w-md p-6 bg-white rounded-lg shadow mx-auto mt-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Purchase SMS Units</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder='Enter Amount'
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-400"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="button"
            className="w-full py-2 px-4 bg-primary hover:bg-[#a9e78d] text-white rounded-md transition-colors"
            onClick={handlePurchase}
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Purchase'}
          </button>
        </div>
      </div>
    )}
    </div>
  </div>
  );
};

export default PurchaseTwo