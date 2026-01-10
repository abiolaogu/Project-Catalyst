import React, { useState, useEffect } from 'react';
import { Search, Filter } from "lucide-react";
import Naira from './utility/Naira';
import { api } from '../../../utils/api'; // Adjust the import path as needed

const History = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [transactions, setTransactions] = useState([]); // State to store transactions
  const [loading, setLoading] = useState(true); // State to handle loading
  const [error, setError] = useState(null); // State to handle errors
  const itemsPerPage = 5;

  // Fetch transactions from the API
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await api.get('/transactions');
        const data = await response.json(); // Parse the JSON response
        if (data.message === "User transactions fetched successfully") {
          setTransactions(data.transactions)
          console.log(data.transactions); // Set the transactions array
        } else {
          throw new Error(data.message || "Failed to fetch transactions");
        }

      } catch (error) {
        setError(error.message);
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Filter transactions based on search query
  const filteredTransactions = transactions.filter(
    (transaction) =>
      transaction.amount.toString().includes(search) ||
      transaction.description.includes(search)
  );

  // Pagination logic
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayedTransactions = filteredTransactions.slice(startIndex, startIndex + itemsPerPage);

  if (loading) {
    return <div className="w-full max-w-6xl mx-auto p-4">Loading...</div>;
  }

  if (error) {
    return (
      <div className="w-full max-w-6xl mx-auto p-4">
        <div className="bg-red-100 border border-red-400 text-red-700 p-4 rounded-lg">
          Error: {error}
        </div>
      </div>
    );
  }

  
  return (
    <div className="w-full max-w-6xl mx-auto p-4">
      {/* Controls */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        
        <div className="relative flex-grow max-w-sm">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-md focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-white">
            <tr>
              <th className="px-6 py-3 text-left">AMOUNT</th>
              <th className="px-6 py-3 text-left">DESCRIPTION</th>
              <th className="px-6 py-3 text-left">DATE</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {displayedTransactions.map((transaction, index) => (
              <tr key={index} className="bg-white hover:bg-gray-50">
                <td className="px-6 py-4">{transaction.amount}</td>
                <td className="px-6 py-4">{transaction.description}</td>
                <td className="px-6 py-4">{new Date(transaction.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4 text-sm">
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 border rounded disabled:opacity-50"
          >
            Previous
          </button>
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default History;