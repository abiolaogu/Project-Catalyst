import { useEffect, useState } from "react";
import { Search, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "../../../utils/api"; // Import the api utility
import helper from "../../../utils/helper";

export default function SalesDashboard() {
  const [reports, setReports] = useState([]); // Initialize reports as an empty array
  const [analytics, setAnalytics] = useState({ total: 0, delivered: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 0);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await api.get("/delivery-report");
        const data = await response.json();

        // Set analytics data
        setAnalytics({
          total: data.report.allMessages || 0,
          delivered: data.report.delivered || 0,
        });

        // Set messages data
        setReports(data.messages.allMessages || []);
        setLoading(false);
      } catch (error) {
        setError(error.message);
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  // Add window resize listener
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const filteredReports = reports.filter(
    (report) =>
      report.recipients?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.message?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  
  const paginatedReports = filteredReports.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handlePageChange = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  // Function to determine which page buttons to display
  const getPageButtons = () => {
    const maxVisibleButtons = windowWidth < 640 ? 3 : windowWidth < 768 ? 5 : 7;
    const buttons = [];
    
    if (totalPages <= maxVisibleButtons) {
      // Show all pages if they fit
      for (let i = 1; i <= totalPages; i++) {
        buttons.push(i);
      }
    } else {
      // Always show first page
      buttons.push(1);
      
      // Calculate start and end of the "middle" section
      let startPage = Math.max(2, currentPage - Math.floor(maxVisibleButtons / 2) + 1);
      let endPage = Math.min(totalPages - 1, startPage + maxVisibleButtons - 3);
      
      // Adjust if we're near the beginning
      if (currentPage < maxVisibleButtons / 2) {
        endPage = maxVisibleButtons - 2;
      }
      
      // Adjust if we're near the end
      if (currentPage > totalPages - maxVisibleButtons / 2) {
        startPage = totalPages - maxVisibleButtons + 2;
      }
      
      // Add ellipsis after first page if needed
      if (startPage > 2) {
        buttons.push('...');
      }
      
      // Add middle pages
      for (let i = startPage; i <= endPage; i++) {
        buttons.push(i);
      }
      
      // Add ellipsis before last page if needed
      if (endPage < totalPages - 1) {
        buttons.push('...');
      }
      
      // Always show last page
      buttons.push(totalPages);
    }
    
    return buttons;
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }
  
  const primaryColor = helper.getCookie('primaryColor');
  const pageButtons = getPageButtons();
  
  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Add analytics summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold mb-2">Total Messages</h3>
          <p className="text-3xl font-bold " style={{ color: `${primaryColor}` }}>{analytics.total}</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold mb-2">delivered Messages</h3>
          <p className="text-3xl font-bold text-green-600">{analytics.delivered}</p>
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
        <table className="w-full min-w-[600px] text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-4 px-6 whitespace-nowrap">Recipients</th>
              <th className="text-left py-4 px-6 whitespace-nowrap">Message</th>
              <th className="text-left py-4 px-6 whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody>
            {paginatedReports.map((report) => (
              <tr key={report.id} className="border-b border-gray-200 last:border-0 hover:bg-gray-50">
                <td className="py-4 px-6">{report.recipients}</td>
                <td className="py-4 px-6 text-gray-500">{report.message}</td>
                <td className="py-4 px-6 text-center">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${
                    report.status === "success" ? "bg-green-600 text-white" :
                    report.status === "pending" ? "bg-yellow-400 text-white" : "bg-red-800 text-white"
                  }`}>
                    {report.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center mt-4 px-2">
        <div className="text-sm text-gray-500 mb-4 sm:mb-0">
          Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredReports.length)} of {filteredReports.length} results
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-1 sm:p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto max-w-xs scrollbar-hide">
            {pageButtons.map((page, index) => 
              typeof page === 'number' ? (
                <button
                  key={index}
                  onClick={() => handlePageChange(page)}
                  className={`w-6 h-6 sm:w-8 sm:h-8 text-xs sm:text-sm rounded-lg flex items-center justify-center ${
                    currentPage === page
                      ? "text-white"
                      : "hover:bg-gray-100"
                  }`} 
                  style={{ background: currentPage === page ? primaryColor : 'transparent' }}
                  aria-label={`Page ${page}`}
                >
                  {page}
                </button>
              ) : (
                <span key={index} className="text-gray-500 w-4 flex justify-center">...</span>
              )
            )}
          </div>
          
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-1 sm:p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}