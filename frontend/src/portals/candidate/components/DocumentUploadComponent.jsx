import React, { useState } from 'react';
import { Upload, Check, X } from 'lucide-react';

const DocumentUploadComponent = ({ 
  documentType, 
  candidateId, 
  onUploadComplete 
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [file, setFile] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file size (max 5MB)
      if (selectedFile.size > 5 * 1024 * 1024) {
        setUploadStatus({ type: 'error', message: 'File size must be less than 5MB' });
        return;
      }
      
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!allowedTypes.includes(selectedFile.type)) {
        setUploadStatus({ type: 'error', message: 'Only PDF, JPG, and PNG files are allowed' });
        return;
      }
      
      setFile(selectedFile);
      setUploadStatus(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setUploadStatus({ type: 'error', message: 'Please select a file' });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('candidateId', candidateId);
      formData.append('documentType', documentType);

      // For now, create a mock document URL
      // In production, you would upload to a server or cloud storage
      const mockDocumentUrl = `/uploads/documents/${candidateId}-${documentType}-${Date.now()}.pdf`;

      const token = localStorage.getItem('access_token');
      const response = await fetch(
        `http://127.0.0.1:8000/api/candidate/onboarding/document/upload?candidate_id=${candidateId}&document_type=${documentType}&document_url=${mockDocumentUrl}&document_name=${file.name}`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      const data = await response.json();
      if (data.success) {
        setUploadStatus({ type: 'success', message: 'Document uploaded successfully' });
        setFile(null);
        setTimeout(() => {
          onUploadComplete && onUploadComplete();
        }, 1000);
      } else {
        setUploadStatus({ type: 'error', message: data.detail || 'Upload failed' });
      }
    } catch (error) {
      setUploadStatus({ type: 'error', message: error.message });
    }
    setUploading(false);
  };

  return (
    <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 transition">
      <div className="flex flex-col items-center justify-center gap-3">
        <Upload className="w-8 h-8 text-gray-400" />
        
        <input
          type="file"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
          id={`upload-${documentType}`}
          accept=".pdf,.jpg,.jpeg,.png"
        />
        
        <label
          htmlFor={`upload-${documentType}`}
          className="text-sm text-gray-600 cursor-pointer hover:text-blue-600 font-medium"
        >
          {file ? file.name : `Click to upload ${documentType}`}
        </label>
        
        <p className="text-xs text-gray-500">PDF, JPG, PNG up to 5MB</p>

        {file && !uploading && (
          <button
            onClick={handleUpload}
            className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
          >
            Upload Document
          </button>
        )}

        {uploading && (
          <div className="text-sm text-blue-600 font-medium">Uploading...</div>
        )}
      </div>

      {uploadStatus && (
        <div className={`mt-3 p-3 rounded flex items-center gap-2 text-sm ${
          uploadStatus.type === 'success'
            ? 'bg-green-100 text-green-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {uploadStatus.type === 'success' ? (
            <Check className="w-4 h-4" />
          ) : (
            <X className="w-4 h-4" />
          )}
          {uploadStatus.message}
        </div>
      )}
    </div>
  );
};

export default DocumentUploadComponent;
