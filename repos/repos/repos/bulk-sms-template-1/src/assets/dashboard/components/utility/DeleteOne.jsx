import React, { useState } from 'react';
import { X } from "lucide-react";
import { Trash2 } from "lucide-react";
import { api } from '../../../../utils/api';

const AddContactModal = ({ isOpen, onClose, onSubmit, isDeleting, error }) => {
  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit();
  };

  return (
    <div className="fixed inset-0 bg-black ml-12 bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md relative animate-fade-in">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Delete Message Template</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-100 text-red-700 rounded-md">
                {error}
              </div>
            )}
            <p className="text-gray-600">Are you sure you want to delete this message template? This action cannot be undone.</p>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="py-2 px-4 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isDeleting}
                className="py-2 px-4 bg-red-800 hover:bg-red-700 text-white rounded-md transition-colors disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const DeleteOne = ({ templateId, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  const handleDelete = async () => {
    try {
      setError(null);
      setIsDeleting(true);
      const response = await api.fetch(`/message-template/${templateId}`, { 
        method: 'DELETE'
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to delete template");
      }

      onDelete(templateId);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to delete template:', error);
      setError(error.message || "Failed to delete template. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="">
      <button
        onClick={() => {
          setError(null);
          setIsModalOpen(true);
        }}
        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-800 text-white rounded-md"
      >
        Delete
        <Trash2 className="w-4 h-4" />
      </button>
      <AddContactModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setError(null);
          setIsModalOpen(false);
        }} 
        onSubmit={handleDelete}
        isDeleting={isDeleting}
        error={error}
      />
    </div>
  );
};

export default DeleteOne;