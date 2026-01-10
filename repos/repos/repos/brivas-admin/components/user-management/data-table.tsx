// "use client";
// import React, { useEffect, useMemo, useState } from "react";
// import {
//   Search,
//   Filter,
//   MoreHorizontal,
//   ChevronLeft,
//   ChevronRight,
// } from "lucide-react";
// import Link from "next/link";
// import { useUsers } from "@/store";

// const STATUS_OPTIONS = ["All", "Active", "Blacklisted"];

// export default function DataTable() {
//   const [search, setSearch] = useState("");
//   const [status, setStatus] = useState("All");
//   const [page, setPage] = useState(1);
//   const { users, isLoading, fetchUsers } = useUsers();

//   // Fetch when page or search changes
//   useEffect(() => {
//     const timeout = setTimeout(() => {
//       fetchUsers(page, search).catch(() => {});
//     }, 300);
//     return () => {
//       clearTimeout(timeout);
//     };
//   }, [page, search, fetchUsers]);

//   // Handlers
//   const handleSearch = (e: {
//     target: { value: React.SetStateAction<string> };
//   }) => {
//     setSearch(e.target.value);
//     setPage(1);
//   };

//   const handleStatus = (newStatus: string) => {
//     setStatus(newStatus);
//     // Note: backend does not support status filter yet; keeping UI only
//     setPage(1);
//   };
  
//   const handlePage = (newPage: number) => {
//     if (newPage >= 1) setPage(newPage);
//   };

//   // Mock download handler
//   const handleDownload = () => {
//     // Create a CSV string from current users
//     const csvRows = [
//       "User ID,Name,Email,Status,Date Joined",
//       ...users.map((item) => {
//         const fullName = `${item.first_name ?? ""} ${item.last_name ?? ""}`.trim();
//         const statusText = item.is_blacklist ? "Blacklisted" : "Active";
//         return `${item.id},${fullName},${item.email},${statusText},${item.reg_time ?? ""}`;
//       }),
//     ];
//     const csvContent = csvRows.join("\n");
//     // Create a blob and trigger download
//     const blob = new Blob([csvContent], { type: "text/csv" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "users.csv";
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     URL.revokeObjectURL(url);
//   };

//   return (
//     <div>
//       <div className="max-w-7xl mx-auto">
//         {/* Table Section */}
//         <div className="bg-white rounded-lg shadow-sm border">
//           {/* Header */}
//           <div className="p-6 border-b">
//             {/* Search and Filter */}
//             <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
//               <div className="relative flex-1 max-w-md">
//                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
//                 <input
//                   type="text"
//                   placeholder="Search..."
//                   value={search}
//                   onChange={handleSearch}
//                   className="w-72 pl-10 py-2 border  bg-muted rounded-3xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
//                 />
//               </div>
//               <div className="flex gap-3 items-center">
//                 <div className="relative">
//                   <select
//                     value={status}
//                     onChange={(e) => handleStatus(e.target.value)}
//                     className="pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-600"
//                   >
//                     {STATUS_OPTIONS.map((option) => (
//                       <option key={option} value={option}>
//                         {option}
//                       </option>
//                     ))}
//                   </select>
//                   <Filter className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
//                 </div>
//                 <button
//                   className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium"
//                   onClick={handleDownload}
//                 >
//                   Download CSV
//                 </button>
//               </div>
//             </div>
//           </div>
//           {/* Table */}
//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-muted border-b">
//                 <tr>
//                   <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
//                     User ID
//                   </th>
//                   <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
//                     Name
//                   </th>
//                   <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
//                     Status
//                   </th>
//                   <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
//                     Email
//                   </th>
//                   <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
//                      Date Joined
//                   </th>
//                   <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
//                     Action
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {isLoading ? (
//                   <tr>
//                     <td colSpan={6} className="text-center py-8 text-gray-400">
//                       Loading...
//                     </td>
//                   </tr>
//                 ) : users?.length === 0 ? (
//                   <tr>
//                     <td colSpan={6} className="text-center py-8 text-gray-400">
//                       No data found.
//                     </td>
//                   </tr>
//                 ) : (
//                   users?.map((item) => (
//                     <tr
//                       key={item.id}
//                       className="border-b hover:bg-gray-50 cursor-pointer"
//                     >
//                       <td className="py-4 px-6 text-sm text-gray-900">
//                         <Link
//                           href={`/dashboard/user-management/${item.id}?status=${item.is_blacklist ? "blacklisted" : "active"}`}
//                           className="hover:underline text-blue-600"
//                         >
//                           {item.id}
//                         </Link>
//                       </td>
//                       <td className="py-4 px-6 text-sm text-gray-600">
//                         {`${item.first_name ?? ""} ${item.last_name ?? ""}`.trim() || "-"}
//                       </td>
//                       <td className="py-4 px-6">
//                         <span
//                           className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
//                             item.is_blacklist
//                               ? "bg-red-100 text-red-800"
//                               : "bg-green-100 text-green-800"
//                           }`}
//                         >
//                           {item.is_blacklist ? "Blacklisted" : "Active"}
//                         </span>
//                       </td>
//                       <td className="py-4 px-6">
//                         {item.email}
//                       </td>
//                       <td className="py-4 px-6 text-sm text-gray-600">
//                         {item.reg_time ? new Date(item.reg_time).toLocaleString() : "-"}
//                       </td>
//                       <td className="py-4 px-6">
//                         <button className="text-gray-400 hover:text-gray-600">
//                           <MoreHorizontal className="w-4 h-4" />
//                         </button>
//                       </td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
//           {/* Pagination */}
//           <div className="flex items-center justify-between px-6 py-4 border-t">
//             <div className="text-sm text-gray-500">
//               {users?.length === 0 ? "No entries" : `Page ${page}`}
//             </div>
//             <div className="flex items-center gap-2">
//               <button
//                 className="p-2 text-gray-400 hover:text-gray-600"
//                 onClick={() => handlePage(page - 1)}
//                 disabled={page === 1}
//               >
//                 <ChevronLeft className="w-4 h-4" />
//               </button>
//               <button
//                 className="p-2 text-gray-400 hover:text-gray-600"
//                 onClick={() => handlePage(page + 1)}
//                 disabled={users?.length === 0}
//               >
//                 <ChevronRight className="w-4 h-4" />
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// working data table with pagination, search, filter, csv export, error handling
"use client";
import React, { useEffect, useState } from "react";
import {
  Search,
  Filter,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { useUserManagement, useUsers } from "@/store";

const STATUS_OPTIONS = ["All", "Active", "Away", "Inactive"];

export default function DataTable() {
  const [localSearch, setLocalSearch] = useState("");
  const [tableUsers, setTableUsers] = useState<any[]>([]); // Local state for users
  
  
  const {
    users,
    isLoading,
    error,
    searchQuery,
    statusFilter,
    currentPage,
    totalPages,
    totalUsers,
    hasNextPage,
    hasPreviousPage,
    fetchUsers,
    searchUsers,
    filterUsersByStatus,
    setCurrentPage,
    exportUsersCSV,
    clearError
  } = useUserManagement();

  async function fetchInitialUsers() {
    try {
      const res = await fetchUsers(1, 10);
      setTableUsers(res.data);
      // console.log("Initial fetchUsers result:", res);
    } catch (err) {
      console.error("Error during initial fetchUsers:", err);
    }
  }

  // Initial data fetch
  useEffect(() => {
    // console.log("DataTable mounted, fetching initial users...");
    fetchInitialUsers();
  }, [fetchUsers]);

  // Debug logging
  useEffect(() => {
    console.log("DataTable state updated:", {
      usersCount: users?.length,
      isLoading,
      error,
      searchQuery,
      statusFilter,
      currentPage,
      totalPages,
      totalUsers
    });
  }, [users, isLoading, error, searchQuery, statusFilter, currentPage, totalPages, totalUsers]);



  // Handle search with debouncing
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (localSearch !== searchQuery) {
        console.log("Triggering search with query:", localSearch);
        searchUsers(localSearch);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [localSearch, searchQuery, searchUsers]);

  // Handlers
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // console.log("Search input changed:", e.target.value);
    setLocalSearch(e.target.value);
  };

  const handleStatusChange = (newStatus: string) => {
    // console.log("Status filter changed:", newStatus);
    filterUsersByStatus(newStatus as "All" | "Active" | "Away" | "Inactive");
  };

  const handlePageChange = (newPage: number) => {
    // console.log("Page changed to:", newPage);
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleDownload = async () => {
    // console.log("Initiating CSV export...");
    try {
      await exportUsersCSV();
      console.log("CSV export completed");
    } catch (error) {
      console.error("CSV export failed:", error);
    }
  };

  // Helper function to format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return dateString;
    }
  };

  console.log("Users: ", users);

  // Helper function to get user status
  const getUserStatus = (user: any) => {
    // Check if user has the new status property
    if (user.status) {
      return user.status;
    }
    // Fallback to is_blacklist for backward compatibility
    if (user.is_blacklist !== undefined) {
      return user.is_blacklist ? "Inactive" : "Active";
    }
    return "Active"; // default
  };

  // Helper function to get status styling
  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-800";
      case "away":
        return "bg-yellow-100 text-yellow-800";
      case "inactive":
      case "blacklisted":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto">
        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex justify-between items-center">
              <p className="text-red-600">{error}</p>
              <button
                onClick={clearError}
                className="text-red-600 hover:text-red-800"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Table Section */}
        <div className="bg-white rounded-lg shadow-sm border">
          {/* Header */}
          <div className="p-6 border-b">
            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={localSearch}
                  onChange={handleSearchChange}
                  className="w-72 pl-10 py-2 border bg-muted rounded-3xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div className="flex gap-3 items-center">
                <div className="relative">
                  <select
                    value={statusFilter}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-600"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <Filter className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                </div>
                <button
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium disabled:opacity-50"
                  onClick={handleDownload}
                  disabled={isLoading}
                >
                  Download CSV
                </button>
              </div>
            </div>

            {/* Stats */}
            {totalUsers > 0 && (
              <div className="mt-4 text-sm text-gray-600">
                Showing {users.length} of {totalUsers} users
              </div>
            )}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted border-b">
                <tr>
                  <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
                    User ID
                  </th>
                  <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
                    Name
                  </th>
                  <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
                    Email
                  </th>
                  <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
                    Phone
                  </th>
                  <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
                    Business
                  </th>
                  <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
                    Status
                  </th>
                  <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
                    Date Joined
                  </th>
                  <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-gray-400">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-2"></div>
                        Loading users...
                      </div>
                    </td>
                  </tr>
                ) : tableUsers?.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-gray-400">
                      {searchQuery || statusFilter !== "All" 
                        ? "No users found matching your criteria." 
                        : "No users found."}
                    </td>
                  </tr>
                ) : (
                  tableUsers.map((user: any) => {
                    const fullName = `${user.first_name || ""} ${user.last_name || ""}`.trim();
                    const userStatus = getUserStatus(user);
                    
                    return (
                      <tr
                        key={user.id}
                        className="border-b hover:bg-gray-50 cursor-pointer"
                      >
                        <td className="py-4 px-6 text-sm text-gray-900">
                          <Link
                            href={`/dashboard/user-management/${user.id}`}
                            className="hover:underline text-blue-600 font-medium"
                          >
                            {user.id}
                          </Link>
                        </td>
                        <td className="py-4 px-6 text-sm text-gray-600">
                          {fullName || "-"}
                        </td>
                        <td className="py-4 px-6 text-sm text-gray-600">
                          {user.email || "-"}
                        </td>
                        <td className="py-4 px-6 text-sm text-gray-600">
                          {user.phone_number || "-"}
                        </td>
                        <td className="py-4 px-6 text-sm text-gray-600">
                          {user.business?.name || "-"}
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusStyle(userStatus)}`}
                          >
                            {userStatus}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-sm text-gray-600">
                          {formatDate(user.dateJoined || (user as any).reg_time)}
                        </td>
                        <td className="py-4 px-6">
                          <button className="text-gray-400 hover:text-gray-600">
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-4 border-t">
            <div className="text-sm text-gray-500">
              {users?.length === 0 
                ? "No entries" 
                : `Page ${currentPage} of ${totalPages || 1} (${totalUsers} total users)`}
            </div>
            <div className="flex items-center gap-2">
              <button
                className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={!hasPreviousPage || isLoading}
                title="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              {/* Page numbers */}
              <div className="flex items-center gap-1 mx-2">
                {totalPages > 0 && (
                  <>
                    {currentPage > 2 && (
                      <>
                        <button
                          onClick={() => handlePageChange(1)}
                          className="px-2 py-1 text-sm text-gray-600 hover:text-gray-900"
                        >
                          1
                        </button>
                        {currentPage > 3 && <span className="text-gray-400">...</span>}
                      </>
                    )}
                    
                    {currentPage > 1 && (
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        className="px-2 py-1 text-sm text-gray-600 hover:text-gray-900"
                      >
                        {currentPage - 1}
                      </button>
                    )}
                    
                    <button
                      className="px-2 py-1 text-sm bg-blue-600 text-white rounded"
                      disabled
                    >
                      {currentPage}
                    </button>
                    
                    {currentPage < totalPages && (
                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        className="px-2 py-1 text-sm text-gray-600 hover:text-gray-900"
                      >
                        {currentPage + 1}
                      </button>
                    )}
                    
                    {currentPage < totalPages - 1 && (
                      <>
                        {currentPage < totalPages - 2 && <span className="text-gray-400">...</span>}
                        <button
                          onClick={() => handlePageChange(totalPages)}
                          className="px-2 py-1 text-sm text-gray-600 hover:text-gray-900"
                        >
                          {totalPages}
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>

              <button
                className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={!hasNextPage || isLoading}
                title="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
//working data table with pagination, search, filter, csv export, error handling

