import React, { useState, useCallback } from 'react';
import { BlobServiceClient } from '@azure/storage-blob';
import { azureConfig } from '../../config/azureConfig';

interface UploadFormProps {
  onUploadComplete?: (fileName: string, blobUrl: string) => void;
}

const UploadForm: React.FC<UploadFormProps> = ({ onUploadComplete }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<string>('');

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setUploadStatus('');
    }
  }, []);

  const uploadToBlob = async (file: File) => {
    try {
      setUploading(true);
      setUploadProgress(0);
      setUploadStatus('Initializing upload...');

      // Create blob service client
      const blobServiceClient = new BlobServiceClient(azureConfig.blobStorage.sasUrl);
      const containerClient = blobServiceClient.getContainerClient(azureConfig.blobStorage.containerName);

      // Generate unique filename
      const timestamp = new Date().getTime();
      const fileName = `${timestamp}-${file.name}`;
      const blockBlobClient = containerClient.getBlockBlobClient(fileName);

      setUploadStatus('Uploading file...');

      // Upload file with progress tracking
      await blockBlobClient.uploadData(file, {
        onProgress: (progress) => {
          const percentage = Math.round((progress.loadedBytes / file.size) * 100);
          setUploadProgress(percentage);
        },
        blobHTTPHeaders: {
          blobContentType: file.type
        }
      });

      const blobUrl = blockBlobClient.url;
      setUploadStatus('Upload completed successfully!');
      
      if (onUploadComplete) {
        onUploadComplete(fileName, blobUrl);
      }

      // Reset form
      setSelectedFile(null);
      setUploadProgress(0);
      
      // Clear success message after 3 seconds
      setTimeout(() => setUploadStatus(''), 3000);

    } catch (error) {
      console.error('Upload failed:', error);
      setUploadStatus('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (selectedFile && !uploading) {
      await uploadToBlob(selectedFile);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="upload-form">
      <h2>Upload Document</h2>
      <form onSubmit={handleSubmit}>
        <div className="file-input-container">
          <input
            type="file"
            id="file-input"
            onChange={handleFileSelect}
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.tiff"
            disabled={uploading}
            className="file-input"
          />
          <label htmlFor="file-input" className="file-input-label">
            {selectedFile ? selectedFile.name : 'Choose file to upload'}
          </label>
        </div>

        {selectedFile && (
          <div className="file-info">
            <p><strong>File:</strong> {selectedFile.name}</p>
            <p><strong>Size:</strong> {formatFileSize(selectedFile.size)}</p>
            <p><strong>Type:</strong> {selectedFile.type}</p>
          </div>
        )}

        {uploading && (
          <div className="upload-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p>{uploadProgress}% uploaded</p>
          </div>
        )}

        {uploadStatus && (
          <div className={`upload-status ${uploadStatus.includes('failed') ? 'error' : 'success'}`}>
            {uploadStatus}
          </div>
        )}

        <button 
          type="submit" 
          disabled={!selectedFile || uploading}
          className="upload-button"
        >
          {uploading ? 'Uploading...' : 'Upload Document'}
        </button>
      </form>
    </div>
  );
};

export default UploadForm;