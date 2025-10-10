import React, { useState, useEffect } from 'react';
import { DocumentAnalysisClient, AzureKeyCredential } from '@azure/ai-form-recognizer';
import { azureConfig } from '../../config/azureConfig';

interface DocumentData {
  content: string;
  tables: any[];
  keyValuePairs: { [key: string]: string };
  entities: any[];
}

interface DocumentViewerProps {
  documentUrl?: string;
  fileName?: string;
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({ documentUrl, fileName }) => {
  const [documentData, setDocumentData] = useState<DocumentData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'content' | 'tables' | 'keyvalue' | 'entities'>('content');

  const analyzeDocument = async (url: string) => {
    try {
      setLoading(true);
      setError('');

      const client = new DocumentAnalysisClient(
        azureConfig.documentIntelligence.endpoint,
        new AzureKeyCredential(azureConfig.documentIntelligence.apiKey)
      );

      const poller = await client.beginAnalyzeDocumentFromUrl(
        'prebuilt-document',
        url
      );

      const result = await poller.pollUntilDone();

      if (result.content) {
        const documentData = {
          content: result.content || '',
          tables: result.tables || [],
          keyValuePairs: {} as { [key: string]: string },
          entities: (result as any).entities || []
        };

        // Extract key-value pairs
        if (result.keyValuePairs) {
          result.keyValuePairs.forEach(kvp => {
            if (kvp.key && kvp.value) {
              documentData.keyValuePairs[kvp.key.content || ''] = kvp.value.content || '';
            }
          });
        }

        setDocumentData(documentData);
      }
    } catch (err) {
      console.error('Document analysis failed:', err);
      setError('Failed to analyze document. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (documentUrl) {
      analyzeDocument(documentUrl);
    }
  }, [documentUrl]);

  const renderContent = () => {
    if (!documentData) return null;

    switch (activeTab) {
      case 'content':
        return (
          <div className="document-content">
            <h3>Extracted Text</h3>
            <div className="text-content">
              {documentData.content.split('\n').map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
          </div>
        );

      case 'tables':
        return (
          <div className="document-tables">
            <h3>Tables ({documentData.tables.length})</h3>
            {documentData.tables.map((table, tableIndex) => (
              <div key={tableIndex} className="table-container">
                <h4>Table {tableIndex + 1}</h4>
                <table className="extracted-table">
                  <tbody>
                    {Array.from({ length: table.rowCount }, (_, rowIndex) => (
                      <tr key={rowIndex}>
                        {Array.from({ length: table.columnCount }, (_, colIndex) => {
                          const cell = table.cells.find((c: any) => 
                            c.rowIndex === rowIndex && c.columnIndex === colIndex
                          );
                          return (
                            <td key={colIndex} className="table-cell">
                              {cell ? cell.content : ''}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        );

      case 'keyvalue':
        return (
          <div className="document-keyvalue">
            <h3>Key-Value Pairs</h3>
            <div className="keyvalue-list">
              {Object.entries(documentData.keyValuePairs).map(([key, value], index) => (
                <div key={index} className="keyvalue-item">
                  <strong>{key}:</strong> {value}
                </div>
              ))}
            </div>
          </div>
        );

      case 'entities':
        return (
          <div className="document-entities">
            <h3>Entities ({documentData.entities.length})</h3>
            <div className="entities-list">
              {documentData.entities.map((entity, index) => (
                <div key={index} className="entity-item">
                  <span className="entity-category">{entity.category}</span>
                  <span className="entity-content">{entity.content}</span>
                  {entity.confidence && (
                    <span className="entity-confidence">
                      ({Math.round(entity.confidence * 100)}%)
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!documentUrl) {
    return (
      <div className="document-viewer">
        <div className="no-document">
          <p>No document selected. Upload a document to view analysis results.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="document-viewer">
      <div className="document-header">
        <h2>Document Analysis</h2>
        {fileName && <p className="document-name">File: {fileName}</p>}
      </div>

      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Analyzing document...</p>
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {documentData && !loading && (
        <>
          <div className="tab-navigation">
            <button 
              className={`tab-button ${activeTab === 'content' ? 'active' : ''}`}
              onClick={() => setActiveTab('content')}
            >
              Content
            </button>
            <button 
              className={`tab-button ${activeTab === 'tables' ? 'active' : ''}`}
              onClick={() => setActiveTab('tables')}
            >
              Tables ({documentData.tables.length})
            </button>
            <button 
              className={`tab-button ${activeTab === 'keyvalue' ? 'active' : ''}`}
              onClick={() => setActiveTab('keyvalue')}
            >
              Key-Value Pairs ({Object.keys(documentData.keyValuePairs).length})
            </button>
            <button 
              className={`tab-button ${activeTab === 'entities' ? 'active' : ''}`}
              onClick={() => setActiveTab('entities')}
            >
              Entities ({documentData.entities.length})
            </button>
          </div>

          <div className="tab-content">
            {renderContent()}
          </div>
        </>
      )}
    </div>
  );
};

export default DocumentViewer;