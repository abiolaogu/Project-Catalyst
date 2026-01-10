import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Search, PencilLine, X } from "lucide-react";
import CSVUploadModal from './utility/Upload';
import Modal from './utility/Modal';
import { api } from "../../../utils/api";
import AddGroupModal from './utility/CreateGroup';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import helper from '../../../utils/helper';

const ContactList = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [isCSVModalOpen, setIsCSVModalOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingContact, setEditingContact] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [pagination, setPagination] = useState({
    totalContacts: 0,
    totalPages: 1,
    currentPage: 1,
    perPage: 10,
  });

  const requestCount = useRef(0);
  const searchInputRef = useRef(null);

  const fetchContacts = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const response = await api.get(`/contacts?page=${page}&perPage=${pagination.perPage}`);
      if (!response.ok) {
        throw new Error('Failed to fetch contacts');
      }
      const data = await response.json();
      setContacts(Array.isArray(data.contacts) ? data.contacts : []);
      setPagination(data.pagination);
      setError(null);
    } catch (err) {
      setError(err.message);
      setContacts([]);
      toast.error('Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  }, [pagination.perPage]);

  useEffect(() => {
    fetchContacts(currentPage);
  }, [currentPage, fetchContacts]);

  const handleSearchInputChange = (e) => {
    setSearchInput(e.target.value);
  };

  const handleSearch = () => {
    setSearchInput(searchInput.trim());
  };
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const clearSearch = () => {
    setSearchInput("");
    setCurrentPage(1);
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  const handleEditContact = async (contactId, updatedData) => {
    try {
      const response = await api.put(`/contact/${contactId}`, updatedData);
      const data = await response.json();

      if (response.ok) {
        toast.success('Contact updated successfully');
        fetchContacts(currentPage);
        setIsEditModalOpen(false);
      } else {
        toast.error(data.message || 'Failed to update contact');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update contact');
    }
  };

  const TableHeader = () => (
    <thead className="bg-white ">
      <tr>
        <th className="text-left px-2 sm:px-6 py-2 text-xs sm:text-sm font-medium text-gray-500">NAME</th>
        <th className="text-left px-2 sm:px-6 py-2 text-xs sm:text-sm font-medium text-gray-500">NUMBER</th>
        <th className="text-left px-2 sm:px-6 py-2 text-xs sm:text-sm font-medium text-gray-500">CONTACT GROUP</th>
      </tr>
    </thead>
  );

  const ContactRow = ({ contact }) => (
    <tr className=" bg-white hover:bg-gray-50">
      <td className="px-2 sm:px-6 py-3 text-xs sm:text-sm">{contact.name || 'N/A'}</td>
      <td className="px-2 sm:px-6 py-3 text-xs sm:text-sm">{contact.number || 'N/A'}</td>
      <td className="px-2 sm:px-6 py-3">
        <div className="flex items-center gap-1 sm:gap-2">
          <span className="px-1 sm:px-2 py-0.5 sm:py-1 text-xxs sm:text-xs bg-green-500 text-white rounded">
            {contact.contactGroupName || 'No Group'}
          </span>
          <button 
            className="text-gray-400 hover:text-gray-600"
            aria-label="Edit contact details"
            onClick={() => {
              setEditingContact(contact);
              setIsEditModalOpen(true);
            }}
          >
            <PencilLine className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
        </div>
      </td>
    </tr>
  );

  const MobileContactCard = ({ contact }) => (
    <div className="p-3 border-b last:border-b-0">
      <div className="flex justify-between items-start mb-1">
        <div className="font-medium text-sm">{contact.name}</div>
        <button 
          className="text-gray-400 hover:text-gray-600"
          aria-label="Edit contact details"
          onClick={() => {
            setEditingContact(contact);
            setIsEditModalOpen(true);
          }}
        >
          <PencilLine className="w-3 h-3 sm:w-4 sm:h-4" />
        </button>
      </div>
      <div className="text-xs text-gray-600 mb-2">{contact.number}</div>
      <div className="flex items-center gap-1">
        <span className="px-1 py-0.5 text-xxs bg-green-500 text-white rounded-lg">
          {contact.contactGroupName || 'No Group'}
        </span>
      </div>
    </div>
  );

  const EditModal = ({ isOpen, onClose, contact, onSave }) => {
    const [formData, setFormData] = useState({
      name: contact?.name || '',
      number: contact?.number || '',
      contactGroupName: contact?.contactGroupName || '',
      contactGroup: contact?.contactGroup || ''
    });
    const [contactGroups, setContactGroups] = useState([]);
    const [loadingGroups, setLoadingGroups] = useState(false);
    const primaryColor = helper.getCookie('primaryColor');
    
    useEffect(() => {
      if (isOpen) {
        fetchContactGroups();
      }
    }, [isOpen]);
  
    const fetchContactGroups = async () => {
      setLoadingGroups(true);
      try {
        const response = await api.get('/contact-groups');
        if (!response.ok) {
          throw new Error('Failed to fetch contact groups');
        }
        const data = await response.json();
        // Extract the `groupName` from the `contacts` array in the response
        const groups = data.contacts.map(group => ({
          id: group.id,
          name: group.groupName // Use `groupName` from the API response
        }));
        setContactGroups(groups);
      } catch (error) {
        console.error('Error fetching contact groups:', error);
        toast.error('Failed to fetch contact groups');
      } finally {
        setLoadingGroups(false);
      }
    };
    
    const handleSubmit = (e) => {
      e.preventDefault();
      onSave(contact.id, formData);
    };
  
    if (!isOpen || !contact) return null;
  
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Edit Contact</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Number</label>
                <input
                  type="text"
                  value={formData.number}
                  onChange={(e) => setFormData(prev => ({ ...prev, number: e.target.value }))}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Contact Group</label>
                <select
                  value={formData.contactGroupName}
                  onChange={(e) => {
                    // Get the selected option element
                    const selectedOption = e.target.options[e.target.selectedIndex];
                    // Get the group ID from the selected option's data attribute
                    const groupId = selectedOption.getAttribute('data-id');
                    // Update both contactGroupName and contactGroup (ID) in formData
                    setFormData(prev => ({
                      ...prev,
                      contactGroupName: e.target.value,
                      contactGroup: groupId
                    }));
                  }}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  disabled={loadingGroups}
                >
                  <option value="">Select a group</option>
                  {contactGroups.map(group => (
                    <option key={group.id} data-id={group.id} value={group.name}>
                      {group.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm text-gray-600 border rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm rounded-md text-white" style={{ background: `${primaryColor}`}}  
                >
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const Pagination = () => {
    const primaryColor = helper.getCookie('primaryColor');
    
    // Generate page buttons
    const renderPageButtons = () => {
      const buttons = [];
      const maxButtons = 5; // Maximum number of page buttons to show
      
      if (pagination.totalPages <= maxButtons) {
        // If we have fewer pages than max buttons, show all pages
        for (let i = 1; i <= pagination.totalPages; i++) {
          buttons.push(
            <button
              key={i}
              onClick={() => setCurrentPage(i)}
              className={`px-2 sm:px-3 py-1 border rounded text-xs sm:text-sm ${
                pagination.currentPage === i 
                  ? 'text-white'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
              style={{ backgroundColor: pagination.currentPage === i ? primaryColor : 'transparent' }}
            >
              {i}
            </button>
          );
        }
      } else {
        // Always show first page
        buttons.push(
          <button
            key={1}
            onClick={() => setCurrentPage(1)}
            className={`px-2 sm:px-3 py-1 border rounded text-xs sm:text-sm ${
              pagination.currentPage === 1 
                ? 'text-white'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            style={{ backgroundColor: pagination.currentPage === 1 ? primaryColor : 'transparent' }}
          >
            1
          </button>
        );
        
        // Calculate start and end for the middle buttons
        let startPage = Math.max(2, pagination.currentPage - 1);
        let endPage = Math.min(pagination.totalPages - 1, startPage + 2);
        
        // Adjust if we're near the beginning
        if (pagination.currentPage <= 3) {
          endPage = Math.min(4, pagination.totalPages - 1);
        }
        
        // Adjust if we're near the end
        if (pagination.currentPage >= pagination.totalPages - 2) {
          startPage = Math.max(2, pagination.totalPages - 3);
        }
        
        // Add ellipsis if needed
        if (startPage > 2) {
          buttons.push(<span key="ellipsis1" className="px-1 sm:px-2">...</span>);
        }
        
        // Add middle pages
        for (let i = startPage; i <= endPage; i++) {
          buttons.push(
            <button
              key={i}
              onClick={() => setCurrentPage(i)}
              className={`px-2 sm:px-3 py-1 border rounded text-xs sm:text-sm ${
                pagination.currentPage === i 
                  ? 'text-white'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
              style={{ backgroundColor: pagination.currentPage === i ? primaryColor : 'transparent' }}
            >
              {i}
            </button>
          );
        }
        
        // Add ellipsis if needed
        if (endPage < pagination.totalPages - 1) {
          buttons.push(<span key="ellipsis2" className="px-1 sm:px-2">...</span>);
        }
        
        // Always show last page
        if (pagination.totalPages > 1) {
          buttons.push(
            <button
              key={pagination.totalPages}
              onClick={() => setCurrentPage(pagination.totalPages)}
              className={`px-2 sm:px-3 py-1 border rounded text-xs sm:text-sm ${
                pagination.currentPage === pagination.totalPages 
                  ? 'text-white'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
              style={{ backgroundColor: pagination.currentPage === pagination.totalPages ? primaryColor : 'transparent' }}
            >
              {pagination.totalPages}
            </button>
          );
        }
      }
      
      return buttons;
    };
    
    return (
      <div className="flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-4 mt-3 sm:mt-4 text-xs sm:text-sm">
        <div>
          {pagination.totalContacts > 0 
            ? `Showing ${((pagination.currentPage - 1) * pagination.perPage) + 1} to ${Math.min(pagination.currentPage * pagination.perPage, pagination.totalContacts)} of ${pagination.totalContacts} contacts`
            : 'No contacts found'
          }
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={pagination.currentPage === 1}
            className="px-2 sm:px-3 py-1 border rounded disabled:opacity-50 text-xs sm:text-sm"
          >
            Previous
          </button>
          
          <div className="hidden sm:flex gap-1">
            {renderPageButtons()}
          </div>
          
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pagination.totalPages))}
            disabled={pagination.currentPage === pagination.totalPages}
            className="px-2 sm:px-3 py-1 border rounded disabled:opacity-50 text-xs sm:text-sm"
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  const filteredContacts = useMemo(() => {
    if (!searchInput.trim()) return contacts;
    const lower = searchInput.trim().toLowerCase();
    return contacts.filter(
      c =>
        (c.name && c.name.toLowerCase().includes(lower)) ||
        (c.number && c.number.toLowerCase().includes(lower))
    );
  }, [contacts, searchInput]);

  return (
    <div className="w-full max-w-6xl mx-auto p-2 sm:p-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4 mb-4 sm:mb-6">
        <div className="flex flex-wrap items-center gap-1 sm:gap-2 w-full sm:w-auto">
          <div className="relative flex-grow sm:flex-grow-0 flex items-center">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search by name or number..."
              value={searchInput}
              onChange={handleSearchInputChange}
              onKeyDown={handleKeyDown}
              className="w-full sm:w-60 pl-6 sm:pl-8 pr-8 py-1 text-xs sm:text-sm border rounded-md focus:outline-none focus:border-green-500"
              aria-label="Search contacts by name or number"
            />
            <Search className="w-3 h-3 sm:w-4 sm:h-4 absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 text-gray-400" />
            {searchInput && (
              <button 
                onClick={clearSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="Clear search"
              >
                <X className="w-3 h-3 sm:w-4 sm:h-4" />
              </button>
            )}
            <button
              onClick={handleSearch}
              className="ml-2 px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm rounded-md flex items-center gap-1"
              aria-label="Search contacts"
            >
              <Search className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>Search</span>
            </button>
          </div>
          {searchInput && (
            <div className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-0">
              Showing results for: "{searchInput}"
              <button 
                onClick={clearSearch} 
                className="ml-1 text-green-600 hover:text-green-700 underline"
              >
                Clear
              </button>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-1 sm:gap-2 w-full sm:w-auto">
          <AddGroupModal />
          <CSVUploadModal isOpen={isCSVModalOpen} onClose={() => setIsCSVModalOpen(false)} />
          <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </div>
      </div>

      <div className="overflow-x-auto border rounded-lg">
        <div className="hidden sm:block">
          <table className="w-full">
            <TableHeader />
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td colSpan="3" className="text-center py-4">Loading...</td>
                </tr>
              ) : filteredContacts.length > 0 ? (
                filteredContacts.map((contact) => (
                  <ContactRow key={contact.id} contact={contact} />
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="text-center py-4">
                    {searchInput ? `No contacts found matching "${searchInput}"` : 'No contacts found'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="sm:hidden">
          {loading ? (
            <div className="text-center py-4">Loading...</div>
          ) : filteredContacts.length > 0 ? (
            filteredContacts.map((contact) => (
              <MobileContactCard key={contact.id} contact={contact} />
            ))
          ) : (
            <div className="text-center py-4">
              {searchInput ? `No contacts found matching "${searchInput}"` : 'No contacts found'}
            </div>
          )}
        </div>
      </div>
      <Pagination />

      {editingContact && (
        <EditModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingContact(null);
          }}
          contact={editingContact}
          onSave={handleEditContact}
        />
      )}
      <ToastContainer />
    </div>
  );
};

export default ContactList;