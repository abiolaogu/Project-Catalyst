import React, { useState, useEffect, useRef } from "react";
import { api } from "../../../utils/api"; // Adjust the import path as needed
import { Check, X, NotebookTabs, Group } from "lucide-react";

import helper from "../../../utils/helper";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
function Compose() {
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [senderIdInput, setSenderIdInput] = useState("");
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const senderIdContainerRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [error, setError] = useState("");
  const [approvedSenderIds, setApprovedSenderIds] = useState([]);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [recipients, setRecipients] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [isLoadingContacts, setIsLoadingContacts] = useState(false);
  const [contactGroups, setContactGroups] = useState([]);
  const [groupContacts, setGroupContacts] = useState({});
  const [selectedGroups, setSelectedGroups] = useState([]);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [isLoadingGroups, setIsLoadingGroups] = useState(false);
  const [isMessageTypeOpen, setIsMessageTypeOpen] = useState(false);
  const [selectedMessageType, setSelectedMessageType] = useState('Transactional');

  const fetchContactGroups = async () => {
    setIsLoadingGroups(true);
    try {
      const groupsResponse = await api.get("/contact-groups");
      if (!groupsResponse.ok) {
        throw new Error("Failed to fetch contact groups");
      }
      const groupsData = await groupsResponse.json();
      const groups = Array.isArray(groupsData.contacts) 
        ? groupsData.contacts 
        : (groupsData.data || []);
      setContactGroups(groups);

      let allContacts = [];
      let currentPage = 1;
      let totalPages = 1;

      while (currentPage <= totalPages) {
        const contactsResponse = await api.get(`/contacts?page=${currentPage}&perPage=50`);
        if (!contactsResponse.ok) {
          throw new Error("Failed to fetch contacts for groups");
        }
        
        const contactsData = await contactsResponse.json();
        const fetchedContacts = Array.isArray(contactsData.contacts) 
          ? contactsData.contacts 
          : (contactsData.data || []);

        allContacts = [...allContacts, ...fetchedContacts];
        
        if (currentPage === 1) {
          totalPages = contactsData.pagination.totalPages || 1;
        }
        currentPage += 1;
      }

      const contactsByGroup = {};
      allContacts.forEach(contact => {
        const groupId = contact.contactGroup;
        if (groupId) {
          if (!contactsByGroup[groupId]) {
            contactsByGroup[groupId] = [];
          }
          contactsByGroup[groupId].push({
            id: contact.id,
            name: contact.name || 'Unknown',
            number: contact.number || contact.phone || contact.phoneNumber || 'Unknown'
          });
        }
      });
      
      setGroupContacts(contactsByGroup);
    } catch (error) {
      console.error("Error fetching contact groups:", error);
      toast.error("Failed to fetch contact groups");
    } finally {
      setIsLoadingGroups(false);
    }
  };

  const handleGroupSelection = (groupId) => {
    if (selectedGroups.includes(groupId)) {
      setSelectedGroups(selectedGroups.filter((id) => id !== groupId));
    } else {
      setSelectedGroups([...selectedGroups, groupId]);
    }
  };

  const applySelectedGroups = () => {
    let allPhoneNumbers = [];
    
    selectedGroups.forEach(groupId => {
      const groupContactList = groupContacts[groupId] || [];
      const groupPhoneNumbers = groupContactList.map(contact => contact.number);
      allPhoneNumbers = [...allPhoneNumbers, ...groupPhoneNumbers];
    });
    
    const uniqueNumbers = [...new Set(allPhoneNumbers)];
    
    if (uniqueNumbers.length > 0) {
      const currentRecipients = recipients.trim() ? recipients.split(',').map(r => r.trim()) : [];
      const allRecipients = [...new Set([...currentRecipients, ...uniqueNumbers])];
      const formattedNumbers = ensureNumbersStartWith234(allRecipients.join(","));
      setRecipients(formattedNumbers);
      
      toast.success(`Added ${uniqueNumbers.length} contact(s) from selected groups`);
    } else {
      toast.info("No contacts found in the selected groups");
    }
    
    setShowGroupModal(false);
  };

  const ensureNumbersStartWith234 = (numbersString) => {
    if (!numbersString) return "";

    const numbers = numbersString.split(",");
    const processedNumbers = numbers.map((number) => {
      const trimmedNumber = number.trim();
      if (!trimmedNumber) return "";
      if (!trimmedNumber.startsWith("234")) {
        if (trimmedNumber.startsWith("0")) {
          return "234" + trimmedNumber.substring(1);
        }
        return "234" + trimmedNumber;
      }
      return trimmedNumber;
    });

    return processedNumbers.filter((num) => num !== "").join(",");
  };

  const handleRecipientsChange = (e) => {
    const input = e.target.value;
    setRecipients(input);
  };

  const validateRecipients = () => {
    const formattedRecipients = ensureNumbersStartWith234(recipients);
    setRecipients(formattedRecipients);
    return formattedRecipients;
  };

  const fetchContacts = async (page = 1) => {
    setIsLoadingContacts(true);
    try {
      const response = await api.get(`/contacts?page=${page}&perPage=${perPage}`);
      if (!response.ok) {
        throw new Error("Failed to fetch contacts");
      }
      const data = await response.json();

      const fetchedContacts = Array.isArray(data.contacts) ? data.contacts : data.contacts || data.data || [];
      const contactList = fetchedContacts.map((contact) => ({
        name: contact.name || 'Unknown',
        number: contact.phone || contact.phoneNumber || contact.number || 'Unknown',
      }));

      setContacts(contactList);
      setTotalPages(data.pagination.totalPages);
      setCurrentPage(data.pagination.currentPage);
    } catch (error) {
      console.error('Error fetching contacts:', error);
      toast.error('Failed to fetch contacts');
    } finally {
      setIsLoadingContacts(false);
    }
  };

  const handleSendMessage = async () => {
    setLoading(true);
    setError("");
    try {
      const effectiveSenderId = senderIdInput;
      
      if (!effectiveSenderId) {
        throw new Error("Sender ID is required. Please select or enter a Sender ID.");
      }
      
      const validatedRecipients = validateRecipients();
      if (!validatedRecipients) {
        throw new Error("Please enter at least one recipient");
      }

      const payload = {
        message,
        to: validatedRecipients,
        from: effectiveSenderId,
        ...(date && time && { scheduleTime: `${date} ${time}` }),
        type: selectedMessageType.toLowerCase(),
      };

      const endpoint = date && time ? "/message/schedule" : "/message";
      const response = await api.post(endpoint, payload);
      const result = await response.json();

      if (response.ok) {
        toast.success(result.message || "Message sent successfully");
        setShowSuccessModal(true);

        setMessage("");
        setDate("");
        setTime("");
        setSenderIdInput("");
        setRecipients("");
      } else {
        setError(result.message || "Failed to send message");
        setShowErrorModal(true);
        toast.error(result.message || "Failed to send message");
      }
    } catch (error) {
      setError(error.message || "An error occurred while sending the message");
      setShowErrorModal(true);
      toast.error(error.message || "An error occurred while sending the message");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
    fetchContactGroups();
  }, []);

  useEffect(() => {
    const fetchApprovedSenderIds = async () => {
      try {
        const response = await api.get("/sender-ids/approved");
        if (!response.ok) {
          throw new Error("Failed to fetch approved sender IDs");
        }
        const data = await response.json();
        const senderIdsArray = Array.isArray(data)
          ? data
          : Array.isArray(data.senderIds)
          ? data.senderIds
          : Array.isArray(data.data)
          ? data.data
          : [];
        setApprovedSenderIds(senderIdsArray);
      } catch (error) {
        console.error("Error fetching approved sender IDs:", error);
        toast.error("Failed to fetch approved sender IDs");
        setApprovedSenderIds([]);
      }
    };

    fetchApprovedSenderIds();
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (senderIdContainerRef.current && !senderIdContainerRef.current.contains(event.target)) {
        setIsDropdownVisible(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const primaryColor = helper.getCookie("primaryColor");

  // Helper to get the type for the selected sender ID
  const getSenderIdType = (input) => {
    if (!input) return null;
    const found = approvedSenderIds.find(idObj => {
      if (typeof idObj === 'object') {
        return (idObj.senderId || idObj.id || idObj.name) === input;
      }
      return idObj === input;
    });
    if (found && typeof found === 'object' && found.type) {
      return found.type.toLowerCase();
    }
    return null;
  };

  // Effect: auto-switch message type if senderId changes and doesn't match
  useEffect(() => {
    const senderType = getSenderIdType(senderIdInput);
    if (senderType && senderType !== selectedMessageType.toLowerCase()) {
      setSelectedMessageType(senderType.charAt(0).toUpperCase() + senderType.slice(1));
    }
  }, [senderIdInput]);

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 shadow-lg rounded-lg">
      <ToastContainer />
      {/* Error Modal removed, use toast instead */}
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Success</h3>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mb-4">
              <p className="text-green-600">Message sent successfully!</p>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowSuccessModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contact Selection Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Select Contacts</h3>
              <button
                onClick={() => setShowContactModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mb-4 max-h-64 overflow-y-auto">
              {isLoadingContacts ? (
                <p>Loading contacts...</p>
              ) : (
                contacts.map((contact, index) => (
                  <div key={index} className="flex items-center space-x-2 py-1">
                    <input
                      type="checkbox"
                      checked={selectedContacts.includes(contact.number)}
                      onChange={() => {
                        if (selectedContacts.includes(contact.number)) {
                          setSelectedContacts(selectedContacts.filter((num) => num !== contact.number));
                        } else {
                          setSelectedContacts([...selectedContacts, contact.number]);
                        }
                      }}
                    />
                    <span className="truncate">{contact.name}</span>
                    <span className="text-gray-500 truncate">({contact.number})</span>
                  </div>
                ))
              )}
            </div>
            <div className="flex justify-between items-center mt-4">
              <button
                onClick={() => {
                  if (currentPage > 1) {
                    fetchContacts(currentPage - 1);
                  }
                }}
                disabled={currentPage === 1 || isLoadingContacts}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => {
                  if (currentPage < totalPages) {
                    fetchContacts(currentPage + 1);
                  }
                }}
                disabled={currentPage === totalPages || isLoadingContacts}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 disabled:opacity-50"
              >
                Next
              </button>
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <button
                onClick={() => {
                  const validatedContacts = ensureNumbersStartWith234(selectedContacts.join(","));
                  setRecipients(validatedContacts);
                  setShowContactModal(false);
                }}
                className="px-4 py-2 text-white rounded-lg" style={{background: `${primaryColor}` }}
              >
                Add Selected
              </button>
              <button
                onClick={() => setShowContactModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Group Selection Modal */}
      {showGroupModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Select Groups</h3>
              <button
                onClick={() => setShowGroupModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mb-4 max-h-64 overflow-y-auto">
              {isLoadingGroups ? (
                <p>Loading groups...</p>
              ) : contactGroups.length === 0 ? (
                <p>No contact groups found</p>
              ) : (
                contactGroups.map((group) => (
                  <div key={group.id} className="flex items-center space-x-2 mb-2">
                    <input
                      type="checkbox"
                      checked={selectedGroups.includes(group.id)}
                      onChange={() => handleGroupSelection(group.id)}
                      id={`group-${group.id}`}
                    />
                    <label htmlFor={`group-${group.id}`} className="flex flex-col flex-1 min-w-0">
                      <span className="font-medium truncate">{group.groupName}</span>
                      <span className="text-xs text-gray-500 truncate">
                        {groupContacts[group.id] ? `${groupContacts[group.id].length} contacts` : '0 contacts'}
                      </span>
                    </label>
                  </div>
                ))
              )}
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <button
                onClick={applySelectedGroups}
                className="px-4 py-2 text-white rounded-lg" style={{background: `${primaryColor}` }}
                disabled={selectedGroups.length === 0}
              >
                Add Selected
              </button>
              <button
                onClick={() => setShowGroupModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Form */}
      <div className="space-y-4 sm:space-y-6">
        {/* Sender ID Combobox Section */}
        <div className="space-y-2">
          <label className="block text-sm sm:text-base text-gray-700">Sender ID </label>
          
          <div className="relative" ref={senderIdContainerRef}>
            <input
              type="text"
              className="w-full px-3 py-2 sm:px-4 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
              value={senderIdInput}
              onChange={(e) => {
                setSenderIdInput(e.target.value);
                setIsDropdownVisible(true);
              }}
              onClick={() => setIsDropdownVisible(true)}
              onFocus={() => setIsDropdownVisible(true)}
              placeholder="Type or select a Sender ID"
              maxLength={11}
              required
            />
            
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
            
            {isDropdownVisible && (
              <div 
                className="absolute w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg z-20 max-h-60 overflow-y-auto"
              >
                {approvedSenderIds && approvedSenderIds.length > 0 ? (
                  <>
                    {senderIdInput && !approvedSenderIds.some(id => 
                      (typeof id === 'object' ? 
                        (id.senderId || id.id || id.name) === senderIdInput : 
                        id === senderIdInput)
                    ) && (
                      <div 
                        className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center"
                        onClick={() => {
                          setIsDropdownVisible(false);
                        }}
                      >
                        <span className="font-medium truncate">Use: "{senderIdInput}"</span>
                        <span className="ml-2 text-xs text-gray-500">(custom)</span>
                      </div>
                    )}
                    
                    {approvedSenderIds
                      .filter(id => {
                        const idValue = typeof id === 'object' ? (id.senderId || id.id || id.name) : id;
                        return idValue.toLowerCase().includes(senderIdInput.toLowerCase());
                      })
                      .map((id, index) => {
                        const idValue = typeof id === 'object' ? (id.senderId || id.id || id.name) : id;
                        return (
                          <div 
                            key={index} 
                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer truncate"
                            onClick={() => {
                              setSenderIdInput(idValue);
                              setIsDropdownVisible(false);
                            }}
                          >
                            {idValue}
                          </div>
                        );
                      })
                    }
                  </>
                ) : (
                  <div className="px-4 py-2 text-gray-500">No approved Sender IDs available</div>
                )}
              </div>
            )}
          </div>
          
          <p className="text-xs sm:text-sm text-gray-600">
            You can type a custom Sender ID or select an approved one from the dropdown. 
            Custom Sender IDs must be approved by the network before they can be used for marketing messages.
          </p>
        </div>

        {/* Message Type Dropdown */}
        <div className="space-y-2">
          <label className="block text-sm sm:text-base text-gray-700">Message Type</label>
          <select
            className="w-full px-3 py-2 sm:px-4 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
            value={selectedMessageType}
            onChange={e => setSelectedMessageType(e.target.value)}
          >
            <option value="Transactional" disabled={(() => {
              const type = getSenderIdType(senderIdInput);
              return type && type !== 'transactional';
            })()}>Transactional</option>
            <option value="Promotional" disabled={(() => {
              const type = getSenderIdType(senderIdInput);
              return type && type !== 'promotional';
            })()}>Promotional</option>
          </select>
          <p className="text-xs sm:text-sm text-gray-600">
            {selectedMessageType === 'Transactional' 
              ? 'Transactional messages are for account updates, alerts, and confirmations.' 
              : 'Promotional messages are for marketing, offers, and advertisements.'}
          </p>
        </div>

        {/* Message Textarea */}
        <div className="space-y-2">
          <label className="block text-sm sm:text-base text-gray-700">Message </label>
          <textarea
            className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-gray-200"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            placeholder="Enter your message here"
          />
          <p className="text-xs sm:text-sm text-gray-500">250 Characters</p>
        </div>

        {/* Recipients Section */}
        <div className="space-y-2">
          <label className="block text-sm sm:text-base text-gray-700">
            Recipients (All numbers will be formatted to start with 234) <span className="text-red-500">*</span>
          </label>
          
          <div className="flex flex-wrap gap-2 mb-2">
            <button
              onClick={() => {
                setShowContactModal(true);
                fetchContacts(1);
              }}
              className="px-3 py-1 text-sm sm:text-base font-medium rounded-lg" 
              style={{color: `${primaryColor}`, border: `1px solid ${primaryColor}` }}
            >
              PhoneBook
            </button>
            <button
              onClick={() => {
                setShowGroupModal(true);
                fetchContactGroups();
              }}
              className="px-3 py-1 text-sm sm:text-base font-medium rounded-lg"
              style={{color: `${primaryColor}`, border: `1px solid ${primaryColor}` }}
            >
              GroupContact
            </button>
          </div>

          <textarea
            className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-gray-200"
            value={recipients}
            onChange={handleRecipientsChange}
            placeholder="234838388389339,234383939939390,234030303030303"
            required
          />
          
          <p className="text-xs sm:text-sm text-gray-600">
            Count: {recipients.split(",").filter((num) => num.trim() !== "").length}
          </p>
        </div>

        {/* Schedule Section */}
        <div className="space-y-2">
          <label className="block text-sm sm:text-base text-gray-700">Schedule</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <input
                type="date"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <input
                type="time"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Send Button */}
        <button
          className="w-full py-2 sm:py-3 hover:bg-[#a5d88c] text-white rounded-lg transition-colors"
          style={{ background: `${primaryColor}` }}
          onClick={handleSendMessage}
          disabled={loading}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Sending...
            </span>
          ) : `Send Message`}
        </button>
      </div>
    </div>
  );
}

export default Compose;