"use client";

import { useState, useEffect } from "react";
import { api } from "../../../utils/api"; // Adjust the import path as necessary

export default function TransactionTable() {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [senderIds, setSenderIds] = useState([]);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchSenderIds = async () => {
      try {
        const response = await api.get("/sender-ids");
        const data = await response.json();
        setSenderIds(data.senderIds);
      } catch (error) {
        console.error("Failed to fetch sender IDs:", error);
      }
    };

    fetchSenderIds();
  }, []);

  const filteredSenderIds = senderIds.filter(
    (sender) =>
      sender.senderId.toLowerCase().includes(search.toLowerCase()) ||
      sender.type.toLowerCase().includes(search.toLowerCase()) ||
      sender.status.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredSenderIds.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentSenderIds = filteredSenderIds.slice(startIndex, endIndex);

  const getStatusColor = (status) => {
    switch (status) {
      case "Approved":
        return "text-green-600";
      case "Pending":
        return "text-gray-500";
      case "Rejected":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4">
      <div className="mb-4">
        <input
          type="search"
          placeholder="Search"
          className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sender ID Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type (Transactional/Promotional)
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentSenderIds.map((sender, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sender.senderId}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sender.type}</td>
                <td className={`px-6 py-4 whitespace-nowrap text-sm ${getStatusColor(sender.status)}`}>
                  {sender.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-700">
          Page {currentPage} of {totalPages}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}