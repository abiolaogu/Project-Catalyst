import { useState, useRef } from "react";
import { ArrowLeft, Cloud, Plus, X } from "lucide-react";
import { api } from '../../../../utils/api';
import helper from "../../../../utils/helper";
function CSVUploadModal({ isOpen, onClose }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.name.endsWith(".csv")) {
        setUploadError("Please select a CSV file");
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      setUploadError(null);
    }
  };

  const handlePlusClick = () => fileInputRef.current?.click();

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError("Please select a file first");
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await api.post("/contact/import", formData, {
        rawBody: true
      });
      
      const result = await response.json();
      console.log("Upload successful:", result);
      setSelectedFile(null);
      onClose();
    } catch (error) {
      setUploadError(error.message || "Upload failed");
      console.error("Upload error:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const response = await api.get("/download-template");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "contacts.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setUploadError("Failed to download template");
      console.error("Download error:", error);
    }
  };

  if (!isOpen) return null;
  const primaryColor = helper.getCookie('primaryColor');
  return (

    <div className="fixed inset-0 flex ml-12 items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <button onClick={onClose} className="text-gray-600 hover:text-gray-900 flex items-center">
            <ArrowLeft className="w-5 h-5 mr-2" />
            <span className="text-xl font-medium">Upload CSV</span>
          </button>
          <button onClick={onClose} className="text-gray-600 hover:text-gray-900">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative mb-6">
          <input ref={fileInputRef} type="file" accept=".csv" onChange={handleFileChange} className="hidden" />
          <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Cloud className="w-12 h-12 mb-3 text-gray-400" />
              <p className="mb-2 text-sm text-gray-500 text-center">
                {selectedFile ? `Selected: ${selectedFile.name}` : "Browse and choose the file you want to upload"}
              </p>
              <button onClick={handlePlusClick} className="p-1 rounded-lg mt-2 hover:bg-[#152a1b]"  style={{ background: `${primaryColor}` }}>
                <Plus className="w-6 h-6 text-white" />
              </button>
            </div>
          </label>
          {uploadError && <p className="text-red-500 text-sm mt-2">{uploadError}</p>}
        </div>

        <div className="flex gap-4">
          <button onClick={handleDownloadTemplate} className="flex-1 px-4 py-2  text-white rounded-md hover:bg-[#152a1b]"   style={{ background: `${primaryColor}` }}>
            Download Template
          </button>
          <button
            onClick={handleUpload}
            className={`flex-1 px-4 py-2 rounded-md transition-colors ${
              isUploading ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-[#DBFFB7] text-gray-700 hover:bg-[#c9f0a6]"
            }`}
            disabled={isUploading}
          >
            {isUploading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const primaryColor = helper.getCookie('primaryColor');

  return (
    <div>
      <button className="px-3 py-1 text-sm  text-white rounded-md" onClick={() => setIsModalOpen(true)}
        style={{ background: `${primaryColor}` }}
        >
        Import Contacts
      </button>
      <CSVUploadModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}

export default App;