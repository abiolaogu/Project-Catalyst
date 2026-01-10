import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, Filter, Copy } from 'lucide-react';
import Edit from './utility/Edit';
import AddTemplate from './utility/AddTemplate';
import DeleteOne from './utility/DeleteOne';
import { api } from '../../../utils/api';
import helper from '../../../utils/helper';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
const Templates = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    totalTemplates: 0,
    totalPages: 1,
    currentPage: 1,
    perPage: 10,
  });

  const requestCount = useRef(0);

  const fetchTemplates = async (page = 1) => {
    if (requestCount.current >= 200) {
      console.log('Stopped fetching after 500 requests');
      return;
    }
    try {
      setLoading(true);
      const response = await api.get(`/message-templates?page=${page}`);
      const data = await response.json();
      console.log('Templates response:', data);
      setTemplates(data.templates || []);
      setPagination(data.pagination || {
        totalTemplates: 0,
        totalPages: 1,
        currentPage: 1,
        perPage: 10,
      });
    } catch (err) {
   toast.error(err.message); 
     
    } finally {
      setLoading(false);
    }
    requestCount.current += 1;
  };

  useEffect(() => {
    fetchTemplates(currentPage);
  }, [currentPage]);

  const refreshTemplates = async () => {
    await fetchTemplates(currentPage);
  };

  const filteredContacts = useMemo(() => {
    return templates.filter((template) => {
      if (!template) return false;
      const searchLower = search.toLowerCase();
      const titleMatch = template.title ? template.title.toLowerCase().includes(searchLower) : false;
      const contentMatch = template.content ? template.content.toLowerCase().includes(searchLower) : false;
      return titleMatch || contentMatch;
    });
  }, [search, templates]);

  const totalPages = pagination.totalPages;
  const displayedContacts = filteredContacts;

  const primaryColor = helper.getCookie('primaryColor');

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6">
      <ToastContainer />
      {/* Header */}
      {/* Show loading state */}
      {loading && (
        <div className="text-center py-4">
          <p>Loading templates...</p>
        </div>
      )}
      {/* Show error state */}
      {error && (
        <div className="text-center py-4 text-red-500">
          <p>Error: {error}</p>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-4 py-1.5 border rounded-md text-sm focus:outline-none focus:border-primary"
            />
            <Search className="w-4 h-4 absolute left-2 top-2 text-gray-400" />
          </div>
        </div>
        <AddTemplate onTemplateAdded={refreshTemplates} />
      </div>

      {/* Show table only if we have data and no error */}
      {!loading && !error && (
        <>
          {/* Table */}
          <div className="overflow-x-auto border rounded-lg shadow-sm">
            <table className="w-full">
              <thead className="bg-white">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                    TEMPLATE TITLE
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                    TEMPLATE CONTENT
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                    ACTIONS
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {displayedContacts.map((template) => (
                  <tr key={template.id} className="bg-white hover:bg-gray-50">
                    <td className="px-4 py-4 text-sm text-gray-700">{template.title}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{template.content}</td>
                    <td className="px-4 py-4 flex items-center gap-2">
                      <Edit
                        template={template}
                        onUpdate={() => refreshTemplates()}
                      />
                      <DeleteOne
                        templateId={template.id}
                        onDelete={() => refreshTemplates()}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-4 text-sm">
            <div className="text-gray-600">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setCurrentPage((prev) => Math.max(prev - 1, 1));
                  fetchTemplates(currentPage - 1);
                }}
                disabled={currentPage === 1}
                className="px-3 py-1 border rounded-md text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => {
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages));
                  fetchTemplates(currentPage + 1);
                }}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border rounded-md text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Templates;