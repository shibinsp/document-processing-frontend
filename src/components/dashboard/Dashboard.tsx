import React, { useState, useEffect } from 'react';

interface DashboardStats {
  totalDocuments: number;
  processingDocuments: number;
  completedDocuments: number;
  failedDocuments: number;
  totalStorage: number;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalDocuments: 0,
    processingDocuments: 0,
    completedDocuments: 0,
    failedDocuments: 0,
    totalStorage: 0
  });
  const [loading, setLoading] = useState(true);

  // Mock data - In a real app, this would come from your backend
  useEffect(() => {
    const mockStats: DashboardStats = {
      totalDocuments: 156,
      processingDocuments: 3,
      completedDocuments: 148,
      failedDocuments: 5,
      totalStorage: 2.4 * 1024 * 1024 * 1024 // 2.4 GB
    };

    setTimeout(() => {
      setStats(mockStats);
      setLoading(false);
    }, 1000);
  }, []);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // formatDate removed with recent activity

  // Recent Activity removed

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Document Processing Dashboard</h1>
        <p>Monitor your document processing activities and system status</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>{stats.totalDocuments}</h3>
            <p>Total Documents</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⚙️</div>
          <div className="stat-content">
            <h3>{stats.processingDocuments}</h3>
            <p>Processing</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{stats.completedDocuments}</h3>
            <p>Completed</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">❌</div>
          <div className="stat-content">
            <h3>{stats.failedDocuments}</h3>
            <p>Failed</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💾</div>
          <div className="stat-content">
            <h3>{formatFileSize(stats.totalStorage)}</h3>
            <p>Storage Used</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="system-status">
          <h2>System Status</h2>
          <div className="status-indicators">
            <div className="status-item">
              <div className="status-indicator online"></div>
              <span>Azure Blob Storage</span>
              <span className="status-text">Online</span>
            </div>
            <div className="status-item">
              <div className="status-indicator online"></div>
              <span>Document Intelligence</span>
              <span className="status-text">Online</span>
            </div>
            <div className="status-item">
              <div className="status-indicator online"></div>
              <span>Cognitive Search</span>
              <span className="status-text">Online</span>
            </div>
            <div className="status-item">
              <div className="status-indicator online"></div>
              <span>Authentication</span>
              <span className="status-text">Online</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;