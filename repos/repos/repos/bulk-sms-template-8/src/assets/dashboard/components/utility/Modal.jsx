import React, { useState, useEffect } from 'react';
import { X } from "lucide-react";
import { api } from "../../../../utils/api";
import { toast } from 'sonner';
import helper from '../../../../utils/helper';
const AddContactModal = ({ isOpen, onClose, onSubmit, onSuccess }) => {
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [contactGroup, setid] = useState("");
  const [groupOptions, setGroupOptions] = useState([]);

  // Fetch group names when the modal opens
  useEffect(() => {
    if (isOpen) {
      fetchGroupNames();
    }
  }, [isOpen]);

  const fetchGroupNames = async () => {
    try {
      const response = await api.get('/contact-groups');
      if (response.ok) {
        const data = await response.json();
        
        // Extract unique contact groups from contacts, filtering out null values
        const uniqueGroups = data.contacts.reduce((groups, contact) => {
          // Only add to groups if both id and groupName exist
          if (true) {
            // Use id as key to avoid duplicates
            groups.set(contact.id, {
              id: contact.id,
              name: contact.groupName // Trim whitespace from group names
            });
          }
          return groups;
        }, new Map());
        console.log(uniqueGroups)
        
        // Convert Map to array and sort by name
        const groups = Array.from(uniqueGroups.values()).sort((a, b) => 
          a.name.localeCompare(b.name)
        );
        
        setGroupOptions(groups);
      } else {
        setError("Failed to fetch group names");
      }
    } catch (err) {
      setError("Failed to fetch group names");
      console.error("Error fetching groups:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await api.post("/contact", { 
        name, 
        number,
        contactGroup: contactGroup ? parseInt(contactGroup, 10) : null // Allow null id
      });
      if (response.ok) {
        onSubmit({ name, number, contactGroup });
        setName("");
        setNumber("");
        setid("");
        onClose();
        toast('Contact added successfully');
        if (onSuccess) onSuccess(); // Call refresh function after successful addition
      } else {
        const data = await response.json();
        setError(data.message || "Failed to add contact");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;
  const primaryColor = helper.getCookie('primaryColor');
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2">
      <div className="bg-white rounded-lg shadow-lg w-72 ml-10 max-w-md relative animate-fade-in">
        <div className="p-2">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-xl font-semibold">Add Contact</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                required
              />
            </div>
            <div>
              <label htmlFor="number" className="block text-sm font-medium text-gray-700 mb-1">
                Number
              </label>
              <input
                type="tel"
                id="number"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="+234897856432"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                required
              />
            </div>
            <div>
              <label htmlFor="id" className="block text-sm font-medium text-gray-700 mb-1">
                Group
              </label>
              <select
                id="id"
                value={contactGroup}
                onChange={(e) => setid(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
              >
                <option value="">Select a group</option>
                {groupOptions.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2 px-4  text-white rounded-md transition-colors" style={{ background: `${primaryColor}` }}
              disabled={loading}
            >
              {loading ? "Adding..." : "Add Contact"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const App = ({ onSuccess }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddContact = (contact) => {
    console.log("New contact:", contact);
  };
  const primaryColor = helper.getCookie('primaryColor');

  return (
    <div className="">
      <button
        onClick={() => setIsModalOpen(true)}
        className="flex-1 sm:flex-none px-3 py-1 text-sm  text-white rounded-md" style={{ background: `${primaryColor}` }}
      >
        Add Contact
      </button>
      <AddContactModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleAddContact}
        onSuccess={onSuccess}
      />
    </div>
  );
};

export default App;