import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './FileUpload.css';

export default function FileUpload() {
  const { user, markFilesUploaded, logout } = useAuth();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const validateFile = (file: File): boolean => {
    const validTypes = ['text/css', 'application/json', 'text/plain', '.csv'];
    const validExtensions = ['.css', '.json', '.csv'];
    
    // Check file type
    if (!validTypes.includes(file.type) && !validExtensions.some(ext => file.name.endsWith(ext))) {
      setError('Please upload a valid file (CSS, JSON, or CSV)');
      return false;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return false;
    }

    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError('');

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (validateFile(file)) {
        setUploadedFile(file);
        setSuccess(false);
      }
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (validateFile(file)) {
        setUploadedFile(file);
        setError('');
        setSuccess(false);
      }
    }
  };

  const handleUpload = async () => {
    if (!uploadedFile) {
      setError('Please select a file to upload');
      return;
    }

    setIsUploading(true);
    setError('');

    try {
      // Simulate file upload with progress
      for (let i = 0; i <= 100; i += 10) {
        setUploadProgress(i);
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // Simulate successful upload
      setSuccess(true);
      setUploadedFile(null);
      setUploadProgress(0);

      // Mark files as uploaded and redirect to dashboard
      setTimeout(() => {
        markFilesUploaded();
      }, 1000);
    } catch (err) {
      setError('Upload failed. Please try again.');
      setIsUploading(false);
    }
  };

  const handleSkip = () => {
    markFilesUploaded();
  };

  return (
    <div className="upload-container">
      <div className="upload-background">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      <div className="upload-wrapper">
        <div className="upload-header">
          <div className="upload-title-section">
            <div className="upload-logo">📊</div>
            <div>
              <h1>Upload Your Data</h1>
              <p className="upload-subtitle">Welcome, {user?.name}</p>
              <p className="upload-description">
                Upload your CSS, JSON, or CSV files to get started with your dashboard
              </p>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </div>

        <div className="upload-content">
          <div className="upload-card">
            {!success ? (
              <>
                <div
                  className={`upload-zone ${isDragging ? 'dragging' : ''} ${
                    uploadedFile ? 'has-file' : ''
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {uploadedFile ? (
                    <div className="file-selected">
                      <div className="file-icon">📁</div>
                      <p className="file-name">{uploadedFile.name}</p>
                      <p className="file-size">
                        ({(uploadedFile.size / 1024).toFixed(2)} KB)
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="upload-icon">📤</div>
                      <p className="upload-text">
                        {isDragging
                          ? 'Drop your file here'
                          : 'Drag & drop your file here'}
                      </p>
                      <p className="upload-subtext">or click to browse</p>
                    </>
                  )}
                  <input
                    type="file"
                    className="file-input"
                    onChange={handleFileInput}
                    accept=".css,.json,.csv"
                    hidden
                    id="file-input"
                  />
                </div>

                <label htmlFor="file-input" className="browse-button">
                  Browse Files
                </label>

                {error && <div className="error-message">{error}</div>}

                {isUploading && (
                  <div className="upload-progress">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    <p className="progress-text">{uploadProgress}%</p>
                  </div>
                )}

                <div className="upload-actions">
                  <button
                    className="upload-button"
                    onClick={handleUpload}
                    disabled={!uploadedFile || isUploading}
                  >
                    {isUploading ? 'Uploading...' : 'Upload File'}
                  </button>
                  <button
                    className="skip-button"
                    onClick={handleSkip}
                    disabled={isUploading}
                  >
                    Skip for Now
                  </button>
                </div>

                <div className="file-info">
                  <h3>📋 Supported Files</h3>
                  <ul>
                    <li><strong>CSS Files</strong> - Upload custom styles (.css)</li>
                    <li><strong>JSON Files</strong> - Upload student data (.json)</li>
                    <li><strong>CSV Files</strong> - Upload data tables (.csv)</li>
                  </ul>
                  <p className="file-limit">Max file size: 5MB</p>
                </div>
              </>
            ) : (
              <div className="success-message">
                <div className="success-icon">✅</div>
                <h2>Upload Successful!</h2>
                <p>Your file has been uploaded successfully.</p>
                <p className="redirect-text">Redirecting to dashboard...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
