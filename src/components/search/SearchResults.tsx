import React, { useState } from 'react';
import { searchService } from '../../services/searchService';

interface SearchResult {
  id: string;
  title: string;
  content: string;
  url: string;
  fields?: { [key: string]: string };
  metadata: {
    fileName: string;
    fileType: string;
    uploadDate: string;
    fileSize: number;
    category?: string;
  };
  score: number;
  highlights?: string[];
}

interface SearchResultsProps {
  results: SearchResult[];
  loading: boolean;
  query: string;
  totalCount: number;
  onResultClick?: (result: SearchResult) => void;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  loading,
  query,
  totalCount,
  onResultClick
}) => {
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editedFields, setEditedFields] = useState<Record<string, { [key: string]: string }>>({});
  const [saveMsg, setSaveMsg] = useState<string>('');
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFileTypeIcon = (fileType: string) => {
    switch (fileType.toLowerCase()) {
      case 'pdf':
        return '📄';
      case 'doc':
      case 'docx':
        return '📝';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'tiff':
        return '🖼️';
      default:
        return '📎';
    }
  };

  const highlightText = (text: string, highlights?: string[]) => {
    if (!highlights || highlights.length === 0) {
      return text;
    }

    let highlightedText = text;
    highlights.forEach(highlight => {
      const regex = new RegExp(`(${highlight})`, 'gi');
      highlightedText = highlightedText.replace(regex, '<mark>$1</mark>');
    });

    return { __html: highlightedText };
  };

  const handleFieldChange = (id: string, key: string, value: string) => {
    setEditedFields(prev => ({
      ...prev,
      [id]: {
        ...(prev[id] || {}),
        [key]: value
      }
    }));
  };

  const handleSaveFields = async (id: string, original?: { [key: string]: string }) => {
    try {
      setSavingId(id);
      setSaveMsg('');
      const fields = editedFields[id] || original || {};
      const ok = await searchService.updateFields(id, fields);
      setSaveMsg(ok ? 'Saved successfully' : 'Save failed');
    } catch (e) {
      setSaveMsg('Save failed');
    } finally {
      setSavingId(null);
      setTimeout(() => setSaveMsg(''), 3000);
    }
  };

  if (loading) {
    return (
      <div className="search-results">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Searching documents...</p>
        </div>
      </div>
    );
  }

  if (!query) {
    return (
      <div className="search-results">
        <div className="no-query">
          <p>Enter a search term to find documents.</p>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="search-results">
        <div className="no-results">
          <h3>No results found</h3>
          <p>No documents match your search for "{query}".</p>
          <div className="search-tips">
            <h4>Search tips:</h4>
            <ul>
              <li>Check your spelling</li>
              <li>Try different keywords</li>
              <li>Use fewer or more general terms</li>
              <li>Remove filters to broaden your search</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="search-results">
      <div className="results-header">
        <h3>Search Results</h3>
        <p className="results-count">
          Found {totalCount} document{totalCount !== 1 ? 's' : ''} for "{query}"
        </p>
      </div>

      <div className="results-list">
        {results.map((result) => (
          <div 
            key={result.id} 
            className="result-item"
            onClick={() => onResultClick?.(result)}
          >
            <div className="result-header">
              <div className="result-title">
                <span className="file-icon">
                  {getFileTypeIcon(result.metadata.fileType)}
                </span>
                <h4>{result.metadata.fileName}</h4>
                <span className="relevance-score">
                  {Math.round(result.score * 100)}% match
                </span>
              </div>
              <div className="result-metadata">
                <span className="file-type">{result.metadata.fileType.toUpperCase()}</span>
                <span className="file-size">{formatFileSize(result.metadata.fileSize)}</span>
                <span className="upload-date">{formatDate(result.metadata.uploadDate)}</span>
                {result.metadata.category && (
                  <span className="category">{result.metadata.category}</span>
                )}
              </div>
            </div>

            <div className="result-content">
              {result.highlights && result.highlights.length > 0 ? (
                <div
                  className="highlighted-content"
                  dangerouslySetInnerHTML={
                    typeof highlightText(result.content, result.highlights) === 'string' 
                      ? { __html: highlightText(result.content, result.highlights) as string }
                      : highlightText(result.content, result.highlights) as { __html: string }
                  }
                />
              ) : (
                <p className="content-preview">
                  {result.content.length > 200 
                    ? `${result.content.substring(0, 200)}...` 
                    : result.content
                  }
                </p>
              )}
            </div>

            {result.fields && (
              <div className="result-fields">
                <h5>Extracted Business Fields</h5>
                <div className="fields-grid">
                  {Object.entries(result.fields).map(([key, value]) => (
                    <div className="field-row" key={`${result.id}-${key}`}>
                      <label className="field-key">{key}</label>
                      <input
                        className="field-input"
                        type="text"
                        defaultValue={value}
                        onChange={(e) => handleFieldChange(result.id, key, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
                <div className="fields-actions">
                  <button
                    className="save-fields"
                    disabled={savingId === result.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSaveFields(result.id, result.fields);
                    }}
                  >
                    {savingId === result.id ? 'Saving...' : 'Save Changes'}
                  </button>
                  {saveMsg && savingId === null && (
                    <span className="save-msg">{saveMsg}</span>
                  )}
                </div>
              </div>
            )}

            <div className="result-actions">
              <button 
                className="view-document"
                onClick={(e) => {
                  e.stopPropagation();
                  onResultClick?.(result);
                }}
              >
                View Document
              </button>
              <a 
                href={result.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="download-link"
                onClick={(e) => e.stopPropagation()}
              >
                Download
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchResults;