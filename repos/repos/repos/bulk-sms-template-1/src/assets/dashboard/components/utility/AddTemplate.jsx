import React, { useState } from 'react';
import { X } from "lucide-react";
import { SquarePlus } from "lucide-react";
import { api } from '../../../../utils/api';
import helper from '../../../../utils/helper';

const AddContactModal = ({ isOpen, onClose, onSubmit }) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await api.post("/message-template", { title, content });
      const data = await response.json();
      
      onSubmit(); // Now just triggers refresh instead of local update
      setTitle("");
      setContent("");
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const primaryColor = helper.getCookie('primaryColor');

  return (
    <div className="fixed inset-0 bg-black ml-12 bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md relative animate-fade-in">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Add Template</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          {error && (
            <div className="text-red-500 text-sm mb-4">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="John doe"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
                required
              />
            </div>
            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
               content 
              </label>
              <textarea
                type="text"
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="message"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 px-4  text-white rounded-md transition-colors disabled:opacity-50"style={{ background: `${primaryColor}` }}
            >
              {loading ? 'Adding...' : 'Add'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const App = ({ onTemplateAdded }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const primaryColor = helper.getCookie('primaryColor');
  
  const handleAddContact = () => {
    onTemplateAdded(); // Now just triggers refresh
    setIsModalOpen(false);
  };

  return (
    <div className="">
      <button
        onClick={() => setIsModalOpen(true)}
        className="flex items-center gap-1 px-3 py-1.5 text-sm text-white rounded-md" style={{ background: `${primaryColor}` }}
      >
        Add Template
        <SquarePlus className="w-4 h-4" />
      </button>
      <AddContactModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleAddContact} 
      />
    </div>
  );
};

export default App;