import React, { useState } from 'react';
import { X } from "lucide-react";
import { api } from "../../../../utils/api";
import helper from '../../../../utils/helper';

const AddGroupModal = ({ isOpen, onClose, onSubmit, onSuccess }) => {
  const [groupName, setGroupName] = useState("");
  const [customTag, setCustomTag] = useState("");
  const [contactIds, setContactIds] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const tagsArray = customTag.split(",").map(tag => tag.trim());
    const contactIdsArray = contactIds.split(",").map(id => parseInt(id.trim(), 10));
    
    try {
      const response = await api.post("/contact-group", {
        groupName,
        customTag: tagsArray,
        contactIds: contactIdsArray,
      });
      
      if (response.ok) {
        onSubmit({ groupName, customTag: tagsArray, contactIds: contactIdsArray });
        setGroupName("");
        setCustomTag("");
        setContactIds("");
        onClose();
        if (onSuccess) onSuccess(); // Call refresh function after successful addition
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const primaryColor = helper.getCookie('primaryColor');
  return (
    <div className="fixed inset-0 ml-12 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md relative animate-fade-in">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Add Group</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="groupName" className="block text-sm font-medium text-gray-700 mb-1">
                Group Name
              </label>
              <input
                type="text"
                id="groupName"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="THE gENg"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                required
              />
            </div>
            <div>
              <label htmlFor="customTag" className="block text-sm font-medium text-gray-700 mb-1">
                Custom Tags (comma-separated)
              </label>
              <input
                type="text"
                id="customTag"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                placeholder="friends, personal"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                required
              />
            </div>
            
            <button
              type="submit"
              className="w-full py-2 px-4  hover:bg-green-600 text-white rounded-md transition-colors" style={{ background: `${primaryColor}` }}
              disabled={loading}
            >
              {loading ? "Adding..." : "Add Group"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const App = ({ onSuccess }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddGroup = (group) => {
    console.log("New Group", group);
  };
  const primaryColor = helper.getCookie('primaryColor');
  return (
    <div>
      <button
        onClick={() => setIsModalOpen(true)}
        className="flex-1 sm:flex-none px-3 py-1 text-sm  text-white rounded-md"style={{ background: `${primaryColor}` }}
      >
        Create Group
      </button>
      <AddGroupModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleAddGroup} 
        onSuccess={onSuccess}
      />
    </div>
  );
};

export default App;
