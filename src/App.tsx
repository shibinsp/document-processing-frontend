import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import Dashboard from './components/dashboard/Dashboard';
import DocumentViewer from './components/document/DocumentViewer';
import SearchBar from './components/search/SearchBar';
import SearchResults from './components/search/SearchResults';
import { searchService, SearchResult } from './services/searchService';
import './App.css';

interface SearchFilters {
  fileType?: string;
  dateRange?: {
    start?: string;
    end?: string;
  };
  category?: string;
}

const App: React.FC = () => {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [totalSearchResults, setTotalSearchResults] = useState(0);
  const [selectedDocument, setSelectedDocument] = useState<{fileName: string, url: string} | null>(null);

  const handleSearch = async (query: string, filters?: SearchFilters) => {
    try {
      setSearchLoading(true);
      setSearchQuery(query);
      const response = await searchService.search(query, filters);
      setSearchResults(response.results);
      setTotalSearchResults(response.totalCount);
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
      setTotalSearchResults(0);
    } finally {
      setSearchLoading(false);
    }
  };

  // Upload removed; selectedDocument is set via search results

  const handleResultClick = (result: SearchResult) => {
    setSelectedDocument({ 
      fileName: result.metadata.fileName, 
      url: result.url 
    });
  };

  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <div className="nav-brand">
            <h1>Document Processing</h1>
          </div>
          <div className="nav-links">
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
            <Link to="/search" className="nav-link">Search</Link>
            <Link to="/viewer" className="nav-link">Viewer</Link>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            {/* Upload route removed */}
            <Route 
              path="/search" 
              element={
                <div className="search-page">
                  <SearchBar onSearch={handleSearch} loading={searchLoading} />
                  <SearchResults 
                    results={searchResults}
                    loading={searchLoading}
                    query={searchQuery}
                    totalCount={totalSearchResults}
                    onResultClick={handleResultClick}
                  />
                </div>
              } 
            />
            <Route 
              path="/viewer" 
              element={
                <DocumentViewer 
                  documentUrl={selectedDocument?.url}
                  fileName={selectedDocument?.fileName}
                />
              } 
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
