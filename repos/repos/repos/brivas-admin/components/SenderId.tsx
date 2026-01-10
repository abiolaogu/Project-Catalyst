// 'use client'
// import React, { useState, useMemo } from 'react';
// import { Search, Filter, FileText, MoreHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
// import Link from "next/link";
// import { useSenderIdManagement } from "@/hooks/use-brivas-admin";

// const PAGE_SIZE = 3;
// const STATUS_OPTIONS = ['All', 'Approved', 'Pending', 'Denied', 'Rejected']; // Use API statuses

// export default function SenderIdDashboard() {
//   const { senderIds, isLoading, error, fetchSenderIds } = useSenderIdManagement();
//   const [search, setSearch] = useState('');
//   const [status, setStatus] = useState('All');
//   const [page, setPage] = useState(1);

//   // Debug: log raw senderIds
//   // console.log("[SenderIdDashboard] senderIds from store:", senderIds)

//   // Map API data to UI shape (robust to varying API shapes)
//   const mappedData = Array.isArray(senderIds)
//     ? senderIds.map((item: any) => {
//         const name = item.sender_id ?? item.sender ?? ''
//         const accountFirst = item["account.first_name"] ?? item.account?.first_name ?? ''
//         const accountLast = item["account.last_name"] ?? item.account?.last_name ?? ''
//         const rawStatus: string = item.status ?? ''
//         const status = rawStatus === 'denied'
//           ? 'Denied'
//           : rawStatus === 'rejected'
//           ? 'Rejected'
//           : rawStatus
//               .toString()
//               .charAt(0)
//               .toUpperCase() + rawStatus.toString().slice(1)

//         return {
//           id: item.id,
//           name,
//           requestedBy: `${accountFirst} ${accountLast}`.trim(),
//           status,
//           submissionDate: '', // If you have a date field, use it here
//           docs: item.docs ?? [],
//         }
//       })
//     : []
//   // console.log('[SenderIdDashboard] mappedData:', mappedData)

//   // Filtered and searched data
//   const filteredData = useMemo(() => {
//     let data = mappedData;
//     if (status !== 'All') {
//       data = data.filter(item => item.status === status);
//     }
//     if (search.trim()) {
//       data = data.filter(item =>
//         item.name.toLowerCase().includes(search.toLowerCase()) ||
//         item.requestedBy.toLowerCase().includes(search.toLowerCase())
//       );
//     }
//     return data;
//   }, [search, status, mappedData]);

//   // Pagination
//   const totalEntries = filteredData.length;
//   const totalPages = Math.ceil(totalEntries / PAGE_SIZE);
//   const paginatedData = filteredData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

//   // Handlers
//   const handleSearch = (e: { target: { value: React.SetStateAction<string>; }; }) => {
//     setSearch(e.target.value);
//     setPage(1);
//     // Optional: trigger server-side search while typing
//     try {
//       fetchSenderIds(1, String(e.target.value))
//     } catch (err) {
//       console.error("[SenderIdDashboard] fetchSenderIds search error:", err)
//     }
//   };
//   const handleStatus = (newStatus: string) => {
//     setStatus(newStatus);
//     setPage(1);
//   };
//   const handlePage = (newPage: number) => {
//     if (newPage >= 1 && newPage <= totalPages) setPage(newPage);
//     // Optional: trigger server-side pagination
//     try {
//       fetchSenderIds(newPage, search)
//     } catch (err) {
//       console.error("[SenderIdDashboard] fetchSenderIds page error:", err)
//     }
//   };

//   // Mock download handler
//   const handleDownload = () => {
//     // Create a mock CSV string
//     const csvRows = [
//       'Sender ID Name,Requested By,Status,Submission Date',
//       ...filteredData.map(item => `${item.name},${item.requestedBy},${item.status},${item.submissionDate}`)
//     ];
//     const csvContent = csvRows.join('\n');
//     // Create a blob and trigger download
//     const blob = new Blob([csvContent], { type: 'text/csv' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = 'sender_ids_mock.csv';
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     URL.revokeObjectURL(url);
//   };

//   if (isLoading) return <div>Loading sender IDs...</div>;
//   if (error) return <div className="text-red-500">Error: {error}</div>;

//   return (
//     <div className="px-2 sm:px-4 md:px-6 lg:px-0">
//       <div className="max-w-7xl mx-auto">
//         {/* Table Section */}
//         <div className="bg-white rounded-lg shadow-sm border">
//           {/* Header */}
//           <div className="p-4 sm:p-6 border-b">
//             {/* Search and Filter */}
//             <div className="flex flex-col gap-4 sm:flex-row sm:gap-6 justify-between items-stretch sm:items-center">
//               <h2 className="text-lg font-semibold text-gray-900 mb-2 sm:mb-0">Sender ID Request</h2>
//               <div className="flex flex-col gap-2 sm:flex-row sm:gap-4 flex-1 sm:max-w-md">
//                 <div className="relative w-full">
//                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
//                   <input
//                     type="text"
//                     placeholder="Search..."
//                     value={search}
//                     onChange={handleSearch}
//                     className="w-full pl-10 py-2 border bg-muted rounded-3xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
//                   />
//                 </div>
//                 <div className="flex gap-2 items-center w-full sm:w-auto">
//                   <div className="relative w-full sm:w-auto">
//                     <select
//                       value={status}
//                       onChange={e => handleStatus(e.target.value)}
//                       className="w-full sm:w-auto pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-600 text-sm"
//                     >
//                       {STATUS_OPTIONS.map(option => (
//                         <option key={option} value={option}>{option}</option>
//                       ))}
//                     </select>
//                     <Filter className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
//                   </div>
//                   <button className="w-full sm:w-auto px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium whitespace-nowrap mt-2 sm:mt-0" onClick={handleDownload}>
//                     Download CSV
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//           {/* Table */}
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[600px] text-sm">
//               <thead className="bg-muted border-b">
//                 <tr>
//                   <th className="text-left py-3 px-2 sm:px-4 md:px-6 font-medium text-gray-700 whitespace-nowrap">Sender ID Name</th>
//                   <th className="text-left py-3 px-2 sm:px-4 md:px-6 font-medium text-gray-700 whitespace-nowrap">Requested By</th>
//                   <th className="text-left py-3 px-2 sm:px-4 md:px-6 font-medium text-gray-700 whitespace-nowrap">Status</th>
//                   <th className="text-left py-3 px-2 sm:px-4 md:px-6 font-medium text-gray-700 whitespace-nowrap">Documents</th>
//                   <th className="text-left py-3 px-2 sm:px-4 md:px-6 font-medium text-gray-700 whitespace-nowrap">Submission Date</th>
//                   <th className="text-left py-3 px-2 sm:px-4 md:px-6 font-medium text-gray-700 whitespace-nowrap">Action</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {paginatedData.length === 0 ? (
//                   <tr>
//                     <td colSpan={6} className="text-center py-8 text-gray-400">No data found.</td>
//                   </tr>
//                 ) : (
//                   paginatedData.map((item) => (
//                     <tr key={item.id} className="border-b hover:bg-gray-50 cursor-pointer">
//                       <td className="py-4 px-2 sm:px-4 md:px-6 text-gray-900 max-w-[180px] truncate">
//                         <Link href={`/dashboard/sender-id/${item.id}?status=${item.status.toLowerCase()}`}
//                           className="hover:underline text-blue-600">
//                           {item.name}
//                         </Link>
//                       </td>
//                       <td className="py-4 px-2 sm:px-4 md:px-6 text-gray-600 max-w-[160px] truncate">{item.requestedBy}</td>
//                       <td className="py-4 px-2 sm:px-4 md:px-6">
//                         <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${item.status === 'Approved' ? 'bg-green-100 text-green-800' : item.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : item.status === 'Denied' || item.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
//                           {item.status}
//                         </span>
//                       </td>
//                       <td className="py-4 px-2 sm:px-4 md:px-6">
//                         <FileText className="w-4 h-4 text-gray-400" />
//                       </td>
//                       <td className="py-4 px-2 sm:px-4 md:px-6 text-gray-600 max-w-[120px] truncate">{item.submissionDate}</td>
//                       <td className="py-4 px-2 sm:px-4 md:px-6">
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
//           <div className="flex flex-col gap-2 sm:flex-row sm:items-center justify-between px-2 sm:px-6 py-4 border-t">
//             <div className="text-sm text-gray-500 mb-2 sm:mb-0">
//               {totalEntries === 0
//                 ? 'No entries'
//                 : `Showing data ${(page - 1) * PAGE_SIZE + 1} to ${Math.min(page * PAGE_SIZE, totalEntries)} of ${totalEntries} entries`}
//             </div>
//             <div className="flex flex-wrap items-center gap-2">
//               <button
//                 className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50"
//                 onClick={() => handlePage(page - 1)}
//                 disabled={page === 1}
//               >
//                 <ChevronLeft className="w-4 h-4" />
//               </button>
//               {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 5).map((p) => (
//                 <button
//                   key={p}
//                   className={`px-3 py-1 text-sm rounded ${page === p ? 'bg-purple-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
//                   onClick={() => handlePage(p)}
//                 >
//                   {p}
//                 </button>
//               ))}
//               {totalPages > 5 && <span className="text-gray-400">...</span>}
//               {totalPages > 5 && (
//                 <button
//                   className={`px-3 py-1 text-sm rounded ${page === totalPages ? 'bg-purple-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
//                   onClick={() => handlePage(totalPages)}
//                 >
//                   {totalPages}
//                 </button>
//               )}
//               <button
//                 className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50"
//                 onClick={() => handlePage(page + 1)}
//                 disabled={page === totalPages || totalEntries === 0}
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



// 'use client'
// import React, { useState, useMemo, useEffect } from 'react';
// import { Search, Filter, FileText, MoreHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
// import Link from "next/link";
// import { useSenderIdManagement } from "@/hooks/use-brivas-admin"; // Updated import

// const PAGE_SIZE = 3;
// const STATUS_OPTIONS = ['All', 'Approved', 'Pending', 'Denied', 'Rejected'];

// export default function SenderIdDashboard() {
//   const { senderIds, isLoading, error, fetchSenderIds, clearError } = useSenderIdManagement();
//   const [search, setSearch] = useState('');
//   const [status, setStatus] = useState('All');
//   const [page, setPage] = useState(1);

//   // Debug logging
//   useEffect(() => {
//     console.log("[SenderIdDashboard] senderIds:", senderIds);
//     console.log("[SenderIdDashboard] isLoading:", isLoading);
//     console.log("[SenderIdDashboard] error:", error);
//   }, [senderIds, isLoading, error]);

//   // Map API data to UI shape - more robust handling
//   const mappedData = useMemo(() => {
//     if (!Array.isArray(senderIds)) {
//       console.warn("[SenderIdDashboard] senderIds is not an array:", senderIds);
//       return [];
//     }

//     return senderIds.map((item: any) => {
//       // Handle both nested and flat account structures
//       const accountFirst = item["account.first_name"] 
//         ?? item.account?.first_name 
//         ?? item.accountFirstName 
//         ?? '';
//       const accountLast = item["account.last_name"] 
//         ?? item.account?.last_name 
//         ?? item.accountLastName 
//         ?? '';
      
//       const rawStatus: string = item.status ?? 'pending';
//       const status = rawStatus === 'denied'
//         ? 'Denied'
//         : rawStatus === 'rejected'
//         ? 'Rejected'
//         : rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);

//       return {
//         id: item.id,
//         name: item.sender_id ?? item.sender ?? 'Unknown',
//         requestedBy: `${accountFirst} ${accountLast}`.trim() || 'Unknown User',
//         status,
//         submissionDate: item.created_at ?? item.submission_date ?? '', // Add date if available
//         docs: Array.isArray(item.docs) ? item.docs : [],
//       };
//     });
//   }, [senderIds]);

//   // Filtered and searched data
//   const filteredData = useMemo(() => {
//     let data = mappedData;
    
//     if (status !== 'All') {
//       data = data.filter(item => item.status === status);
//     }
    
//     if (search.trim()) {
//       const searchLower = search.toLowerCase();
//       data = data.filter(item =>
//         item.name.toLowerCase().includes(searchLower) ||
//         item.requestedBy.toLowerCase().includes(searchLower)
//       );
//     }
    
//     return data;
//   }, [search, status, mappedData]);

//   // Pagination
//   const totalEntries = filteredData.length;
//   const totalPages = Math.ceil(totalEntries / PAGE_SIZE);
//   const paginatedData = filteredData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

//   // Handlers
//   const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const newSearch = e.target.value;
//     setSearch(newSearch);
//     setPage(1);
    
//     // Debounced server-side search (optional)
//     try {
//       await fetchSenderIds(1, newSearch);
//     } catch (err) {
//       console.error("[SenderIdDashboard] Search error:", err);
//     }
//   };

//   const handleStatus = (newStatus: string) => {
//     setStatus(newStatus);
//     setPage(1);
//   };

//   const handlePage = async (newPage: number) => {
//     if (newPage >= 1 && newPage <= totalPages) {
//       setPage(newPage);
      
//       // Optional: trigger server-side pagination
//       try {
//         await fetchSenderIds(newPage, search);
//       } catch (err) {
//         console.error("[SenderIdDashboard] Pagination error:", err);
//       }
//     }
//   };

//   // Refresh handler
//   const handleRefresh = async () => {
//     try {
//       clearError();
//       await fetchSenderIds(page, search);
//     } catch (err) {
//       console.error("[SenderIdDashboard] Refresh error:", err);
//     }
//   };

//   // Download handler
//   const handleDownload = () => {
//     const csvRows = [
//       'Sender ID Name,Requested By,Status,Submission Date',
//       ...filteredData.map(item => `${item.name},${item.requestedBy},${item.status},${item.submissionDate}`)
//     ];
//     const csvContent = csvRows.join('\n');
    
//     const blob = new Blob([csvContent], { type: 'text/csv' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = 'sender_ids.csv';
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     URL.revokeObjectURL(url);
//   };

//   // Loading state
//   if (isLoading && senderIds.length === 0) {
//     return (
//       <div className="px-2 sm:px-4 md:px-6 lg:px-0">
//         <div className="max-w-7xl mx-auto">
//           <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
//             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
//             <p className="text-gray-600">Loading sender IDs...</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // Error state
//   if (error) {
//     return (
//       <div className="px-2 sm:px-4 md:px-6 lg:px-0">
//         <div className="max-w-7xl mx-auto">
//           <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
//             <div className="text-red-500 mb-4">
//               <p className="font-medium">Error loading sender IDs</p>
//               <p className="text-sm mt-1">{error}</p>
//             </div>
//             <button
//               onClick={handleRefresh}
//               className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
//             >
//               Try Again
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="px-2 sm:px-4 md:px-6 lg:px-0">
//       <div className="max-w-7xl mx-auto">
//         {/* Debug Info - Remove in production */}
//         {/* {process.env.NODE_ENV === 'development' && (
//           <div className="mb-4 p-4 bg-gray-100 rounded text-sm">
//             <p><strong>Debug:</strong> Total items: {senderIds.length}, Filtered: {filteredData.length}, Mapped: {mappedData.length}</p>
//           </div>
//         )} */}
        
//         {/* Table Section */}
//         <div className="bg-white rounded-lg shadow-sm border">
//           {/* Header */}
//           <div className="p-4 sm:p-6 border-b">
//             <div className="flex flex-col gap-4 sm:flex-row sm:gap-6 justify-between items-stretch sm:items-center">
//               <div className="flex items-center gap-4">
//                 <h2 className="text-lg font-semibold text-gray-900">Sender ID Request</h2>
//                 {isLoading && (
//                   <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
//                 )}
//               </div>
              
//               <div className="flex flex-col gap-2 sm:flex-row sm:gap-4 flex-1 sm:max-w-md">
//                 <div className="relative w-full">
//                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
//                   <input
//                     type="text"
//                     placeholder="Search sender IDs or users..."
//                     value={search}
//                     onChange={handleSearch}
//                     className="w-full pl-10 py-2 border bg-muted rounded-3xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
//                   />
//                 </div>
//                 <div className="flex gap-2 items-center w-full sm:w-auto">
//                   <div className="relative w-full sm:w-auto">
//                     <select
//                       value={status}
//                       onChange={e => handleStatus(e.target.value)}
//                       className="w-full sm:w-auto pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-600 text-sm"
//                     >
//                       {STATUS_OPTIONS.map(option => (
//                         <option key={option} value={option}>{option}</option>
//                       ))}
//                     </select>
//                     <Filter className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
//                   </div>
//                   <button 
//                     className="w-full sm:w-auto px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium whitespace-nowrap" 
//                     onClick={handleDownload}
//                     disabled={filteredData.length === 0}
//                   >
//                     Download CSV
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Table */}
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[600px] text-sm">
//               <thead className="bg-muted border-b">
//                 <tr>
//                   <th className="text-left py-3 px-2 sm:px-4 md:px-6 font-medium text-gray-700 whitespace-nowrap">Sender ID Name</th>
//                   <th className="text-left py-3 px-2 sm:px-4 md:px-6 font-medium text-gray-700 whitespace-nowrap">Requested By</th>
//                   <th className="text-left py-3 px-2 sm:px-4 md:px-6 font-medium text-gray-700 whitespace-nowrap">Status</th>
//                   <th className="text-left py-3 px-2 sm:px-4 md:px-6 font-medium text-gray-700 whitespace-nowrap">Documents</th>
//                   <th className="text-left py-3 px-2 sm:px-4 md:px-6 font-medium text-gray-700 whitespace-nowrap">Submission Date</th>
//                   <th className="text-left py-3 px-2 sm:px-4 md:px-6 font-medium text-gray-700 whitespace-nowrap">Action</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {paginatedData.length === 0 ? (
//                   <tr>
//                     <td colSpan={6} className="text-center py-8 text-gray-400">
//                       {search || status !== 'All' 
//                         ? 'No matching sender IDs found.' 
//                         : 'No sender IDs available.'}
//                     </td>
//                   </tr>
//                 ) : (
//                   paginatedData.map((item) => (
//                     <tr key={item.id} className="border-b hover:bg-gray-50 cursor-pointer">
//                       <td className="py-4 px-2 sm:px-4 md:px-6 text-gray-900 max-w-[180px] truncate">
//                         <Link 
//                           href={`/dashboard/sender-id/${item.id}?status=${item.status.toLowerCase()}`}
//                           className="hover:underline text-blue-600"
//                         >
//                           {item.name}
//                         </Link>
//                       </td>
//                       <td className="py-4 px-2 sm:px-4 md:px-6 text-gray-600 max-w-[160px] truncate">
//                         {item.requestedBy}
//                       </td>
//                       <td className="py-4 px-2 sm:px-4 md:px-6">
//                         <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
//                           item.status === 'Approved' 
//                             ? 'bg-green-100 text-green-800' 
//                             : item.status === 'Pending' 
//                             ? 'bg-yellow-100 text-yellow-800' 
//                             : item.status === 'Denied' || item.status === 'Rejected'
//                             ? 'bg-red-100 text-red-800' 
//                             : 'bg-gray-100 text-gray-800'
//                         }`}>
//                           {item.status}
//                         </span>
//                       </td>
//                       <td className="py-4 px-2 sm:px-4 md:px-6">
//                         <div className="flex items-center gap-1">
//                           <FileText className="w-4 h-4 text-gray-400" />
//                           <span className="text-xs text-gray-500">
//                             {item.docs.length} doc{item.docs.length !== 1 ? 's' : ''}
//                           </span>
//                         </div>
//                       </td>
//                       <td className="py-4 px-2 sm:px-4 md:px-6 text-gray-600 max-w-[120px] truncate">
//                         {item.submissionDate || 'N/A'}
//                       </td>
//                       <td className="py-4 px-2 sm:px-4 md:px-6">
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
//           <div className="flex flex-col gap-2 sm:flex-row sm:items-center justify-between px-2 sm:px-6 py-4 border-t">
//             <div className="text-sm text-gray-500 mb-2 sm:mb-0">
//               {totalEntries === 0
//                 ? 'No entries'
//                 : `Showing data ${(page - 1) * PAGE_SIZE + 1} to ${Math.min(page * PAGE_SIZE, totalEntries)} of ${totalEntries} entries`}
//             </div>
//             <div className="flex flex-wrap items-center gap-2">
//               <button
//                 className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
//                 onClick={() => handlePage(page - 1)}
//                 disabled={page === 1 || isLoading}
//               >
//                 <ChevronLeft className="w-4 h-4" />
//               </button>
              
//               {/* Page numbers */}
//               {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
//                 const pageNum = i + 1;
//                 return (
//                   <button
//                     key={pageNum}
//                     className={`px-3 py-1 text-sm rounded ${
//                       page === pageNum 
//                         ? 'bg-purple-600 text-white' 
//                         : 'text-gray-600 hover:bg-gray-100'
//                     } disabled:opacity-50`}
//                     onClick={() => handlePage(pageNum)}
//                     disabled={isLoading}
//                   >
//                     {pageNum}
//                   </button>
//                 );
//               })}
              
//               {/* Show ellipsis and last page if needed */}
//               {totalPages > 5 && (
//                 <>
//                   <span className="text-gray-400">...</span>
//                   <button
//                     className={`px-3 py-1 text-sm rounded ${
//                       page === totalPages 
//                         ? 'bg-purple-600 text-white' 
//                         : 'text-gray-600 hover:bg-gray-100'
//                     } disabled:opacity-50`}
//                     onClick={() => handlePage(totalPages)}
//                     disabled={isLoading}
//                   >
//                     {totalPages}
//                   </button>
//                 </>
//               )}
              
//               <button
//                 className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
//                 onClick={() => handlePage(page + 1)}
//                 disabled={page === totalPages || totalEntries === 0 || isLoading}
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

'use client'
import React, { useState, useMemo, useEffect } from 'react'
import { Search, Filter, FileText, MoreHorizontal, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from "next/link"
import { useSenderIdManagement } from "@/hooks/use-brivas-admin"

const PAGE_SIZE = 3
const STATUS_OPTIONS = ['All', 'Approved', 'Pending', 'Denied', 'Rejected']

export default function SenderIdDashboard() {
  const { senderIds, isLoading, error, fetchSenderIds, clearError } = useSenderIdManagement()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [page, setPage] = useState(1)

  // ⏺ Fetch on mount
  useEffect(() => {
    fetchSenderIds(page, search)
  }, [page, search, fetchSenderIds])

  const mappedData = useMemo(() => {
    if (!Array.isArray(senderIds)) return []
    return senderIds.map((item: any) => {
      const accountFirst = item["account.first_name"] ?? item.account?.first_name ?? ''
      const accountLast = item["account.last_name"] ?? item.account?.last_name ?? ''
      const rawStatus = item.status ?? 'pending'
      const status = rawStatus === 'denied'
        ? 'Denied'
        : rawStatus === 'rejected'
        ? 'Rejected'
        : rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1)
      return {
        id: item.id,
        name: item.sender_id ?? item.sender ?? 'Unknown',
        requestedBy: `${accountFirst} ${accountLast}`.trim() || 'Unknown User',
        status,
        submissionDate: item.created_at ?? item.submission_date ?? '',
        docs: Array.isArray(item.docs) ? item.docs : [],
      }
    })
  }, [senderIds])

  const filteredData = useMemo(() => {
    let data = mappedData
    if (status !== 'All') data = data.filter(item => item.status === status)
    if (search.trim()) {
      const searchLower = search.toLowerCase()
      data = data.filter(item =>
        item.name.toLowerCase().includes(searchLower) ||
        item.requestedBy.toLowerCase().includes(searchLower)
      )
    }
    return data
  }, [search, status, mappedData])

  const totalEntries = filteredData.length
  const totalPages = Math.ceil(totalEntries / PAGE_SIZE)
  const paginatedData = filteredData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleRefresh = async () => {
    clearError()
    await fetchSenderIds(page, search)
  }

  // Loading state
  if (isLoading && senderIds.length === 0) {
    return <div className="p-8 text-center">Loading sender IDs...</div>
  }

  // Error state
  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">{error}</p>
        <button onClick={handleRefresh} className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg">
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="px-4">
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-4 border-b flex justify-between">
          <h2 className="text-lg font-semibold">Sender ID Requests</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted border-b">
              <tr>
                <th className="py-3 px-4 text-left">Sender ID Name</th>
                <th className="py-3 px-4 text-left">Requested By</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-left">Documents</th>
                <th className="py-3 px-4 text-left">Submission Date</th>
                <th className="py-3 px-4 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-400">
                    No sender IDs found
                  </td>
                </tr>
              ) : (
                paginatedData.map(item => (
                  <tr key={item.id} className="border-b hover:bg-gray-50">
                    <td className="py-4 px-4 text-blue-600 hover:underline">
                      <Link href={`/dashboard/sender-id/${item.id}?status=${item.status.toLowerCase()}`}>
                        {item.name}
                      </Link>
                    </td>
                    <td className="py-4 px-4">{item.requestedBy}</td>
                    <td className="py-4 px-4">{item.status}</td>
                    <td className="py-4 px-4">{item.docs.length} docs</td>
                    <td className="py-4 px-4">{item.submissionDate || 'N/A'}</td>
                    <td className="py-4 px-4">
                      <button className="text-gray-400 hover:text-gray-600">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="p-4 flex justify-between text-sm">
          <span>
            {totalEntries === 0 ? 'No entries' : `Showing ${((page - 1) * PAGE_SIZE) + 1} to ${Math.min(page * PAGE_SIZE, totalEntries)} of ${totalEntries}`}
          </span>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft /></button>
            <button disabled={page === totalPages} onClick={() => setPage(page + 1)}><ChevronRight /></button>
          </div>
        </div>
      </div>
    </div>
  )
}
