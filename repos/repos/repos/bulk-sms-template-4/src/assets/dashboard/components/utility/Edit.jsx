import React, { useState } from 'react';
import { X, PencilLine } from "lucide-react";
import { api } from '../../../../utils/api';
import helper from '../../../../utils/helper';

const AddContactModal = ({ isOpen, onClose, onSubmit, template, isEditing }) => {
  const [name, setName] = useState(template?.title || "");
  const [message, setMessage] = useState(template?.content || "");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit({ title: name, content: message });
    onClose();
  };
  const primaryColor = helper.getCookie('primaryColor');
  return (
    <div className="fixed inset-0 bg-black ml-12 bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md relative animate-fade-in">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Edit Message</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter title"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
                required
              />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                Message 
              </label>
              <textarea
                type="text"
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter message content"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isEditing}
              className="w-full py-2 px-4  text-white rounded-md transition-colors disabled:opacity-50"style={{ background: `${primaryColor}` }}
            >
              {isEditing ? 'Updating...' : 'Update'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const Edit = ({ template, onUpdate }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const primaryColor = helper.getCookie('primaryColor');
  
  const handleEdit = async (updatedData) => {
    try {
      setIsEditing(true);
      const response = await api.fetch(`/message-template/${template.id}`, {
        method: 'PUT',
        body: JSON.stringify(updatedData)
      });
      
      const data = await response.json();
      onUpdate(); // Now just triggers refresh instead of local update
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to update template:', error);
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="">
      <button
        onClick={() => setIsModalOpen(true)}
        className="flex items-center gap-1 px-3 py-1.5 text-sm text-white rounded-md hover:bg-primary/90" style={{ background: `${primaryColor}` }}
      >
        Edit
        <PencilLine className="w-4 h-4" />
      </button>
      <AddContactModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleEdit}
        template={template}
        isEditing={isEditing}
      />
    </div>
  );
};

export default Edit;