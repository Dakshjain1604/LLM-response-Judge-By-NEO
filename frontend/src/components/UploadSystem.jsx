import React, { useState, useRef } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, X } from 'lucide-react';
import { parseFile, validateResponses } from '../utils/fileParser';

const UploadSystem = ({ onDataLoaded, onClose }) => {
  const [file, setFile] = useState(null);
  const [data, setData] = useState([]);
  const [preview, setPreview] = useState([]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const processFile = async (selectedFile) => {
    if (!selectedFile) return;

    const allowedTypes = ['text/csv', 'application/json', 'text/plain'];
    const maxSize = 10 * 1024 * 1024;

    if (!allowedTypes.includes(selectedFile.type) && !selectedFile.name.match(/\.(csv|json)$/i)) {
      setErrors(['Invalid file type. Please upload a CSV or JSON file.']);
      return;
    }

    if (selectedFile.size > maxSize) {
      setErrors(['File size exceeds 10MB limit.']);
      return;
    }

    setFile(selectedFile);
    setLoading(true);
    setErrors([]);

    try {
      const parsedData = await parseFile(selectedFile);
      const validationErrors = validateResponses(parsedData);

      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        setData([]);
        setPreview([]);
      } else {
        setData(parsedData);
        setPreview(parsedData.slice(0, 5));
        setErrors([]);
      }
    } catch (error) {
      setErrors([error.message || 'Failed to parse file. Please check the format.']);
      setData([]);
      setPreview([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (e) => {
    const selectedFile = e.target.files[0];
    await processFile(selectedFile);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.target === e.currentTarget) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    await processFile(droppedFile);
  };

  const handleClickUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleUpload = () => {
    if (data.length > 0) {
      onDataLoaded(data);
      if (onClose) onClose();
    }
  };

  const handleClear = () => {
    setFile(null);
    setData([]);
    setPreview([]);
    setErrors([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden animate-slide-up">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Upload className="w-6 h-6 text-primary" />
            Upload Responses
          </h2>
          {onClose && (
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          )}
        </div>

        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <div
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragging
                ? 'border-primary bg-primary/5 dark:bg-primary/10'
                : 'border-gray-300 dark:border-gray-600'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.json"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <div className="flex flex-col items-center gap-4 pointer-events-none">
              <FileText className={`w-16 h-16 ${isDragging ? 'text-primary' : 'text-gray-400'}`} />
              <div>
                <p className="text-lg font-semibold mb-2">
                  {file ? file.name : isDragging ? 'Drop file here' : 'Choose a file or drag it here'}
                </p>
                <p className="text-sm text-gray-500">
                  Supported formats: CSV, JSON (max 10MB)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClickUpload}
              className="btn-primary mt-4 pointer-events-auto"
            >
              Select File
            </button>
          </div>

          {loading && (
            <div className="text-center py-4">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <p className="mt-2 text-gray-600">Parsing file...</p>
            </div>
          )}

          {errors.length > 0 && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-red-900 dark:text-red-300 mb-2">
                    Validation Errors
                  </h3>
                  <ul className="text-sm text-red-800 dark:text-red-400 space-y-1">
                    {errors.map((error, idx) => (
                      <li key={idx}>• {error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {preview.length > 0 && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <h3 className="font-semibold text-green-900 dark:text-green-300">
                    File loaded successfully!
                  </h3>
                  <p className="text-sm text-green-800 dark:text-green-400">
                    {data.length} responses ready for evaluation
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">Preview (first 5 rows):</h4>
                {preview.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-sm font-semibold text-gray-500">
                        Row {idx + 1}
                      </span>
                      {item.category && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                          {item.category}
                        </span>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Question:
                        </span>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {item.question.substring(0, 100)}
                          {item.question.length > 100 ? '...' : ''}
                        </p>
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Response:
                        </span>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {item.response.substring(0, 150)}
                          {item.response.length > 150 ? '...' : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
              File Format Requirements
            </h3>
            <div className="text-sm text-blue-800 dark:text-blue-400 space-y-2">
              <p><strong>CSV Format:</strong> Must include columns named "question" and "response"</p>
              <p><strong>JSON Format:</strong> Array of objects with "question" and "response" fields</p>
              <p>Optional: Include "category" field for categorization</p>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3 justify-end">
          <button onClick={handleClear} className="btn-secondary">
            Clear
          </button>
          <button
            onClick={handleUpload}
            disabled={data.length === 0}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Use These Responses ({data.length})
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadSystem;