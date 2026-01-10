import React from 'react'
import { Upload } from 'lucide-react';
import helper from '../../../../utils/helper';
const Cac = () => {
  const primaryColor = helper.getCookie('primaryColor');
  return (
    <div>
            <div className="space-y-2">
              <label className="text-gray-700">CAC Certificate.</label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center border-gray-300">
                <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="text-sm text-gray-600">
                  Browse and choose the files you want to upload from your computer.
                </p>
                <button className="mt-4 px-4 py-2 rounded-md transition-colors border   text-white bg-primary hover:bg-green-900">
                  <span className="text-lg font-bold mr-1">+</span>
                </button>
              </div>
              <p className="text-sm text-gray-500">PDF, Max: 5MB</p>
            </div>
    </div>
  )
}

export default Cac