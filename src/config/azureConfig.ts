// Azure Services Configuration
export const azureConfig = {
  // Azure Blob Storage
  blobStorage: {
    sasUrl: process.env.REACT_APP_BLOB_SAS_URL || '',
    containerName: 'documents'
  },

  // Azure Document Intelligence (Form Recognizer)
  documentIntelligence: {
    endpoint: process.env.REACT_APP_FORM_RECOGNIZER_ENDPOINT || '',
    apiKey: process.env.REACT_APP_FORM_RECOGNIZER_API_KEY || ''
  },

  // Azure Cognitive Search
  cognitiveSearch: {
    endpoint: process.env.REACT_APP_SEARCH_ENDPOINT || '',
    apiKey: process.env.REACT_APP_SEARCH_API_KEY || '',
    indexName: process.env.REACT_APP_SEARCH_INDEX_NAME || 'wwu-deeds-index'
  },

  // Azure AD Authentication
  azureAD: {
    clientId: process.env.REACT_APP_AZURE_AD_CLIENT_ID || '',
    authority: process.env.REACT_APP_AZURE_AD_AUTHORITY || '',
    redirectUri: process.env.REACT_APP_AZURE_AD_REDIRECT_URI || 'http://localhost:3000'
  },

  // Power BI (Optional)
  powerBI: {
    workspaceId: process.env.REACT_APP_POWER_BI_WORKSPACE_ID || '',
    reportId: process.env.REACT_APP_POWER_BI_REPORT_ID || ''
  }
};

// MSAL Configuration for Azure AD
export const msalConfig = {
  auth: {
    clientId: azureConfig.azureAD.clientId,
    authority: azureConfig.azureAD.authority,
    redirectUri: azureConfig.azureAD.redirectUri,
  },
  cache: {
    cacheLocation: 'sessionStorage',
    storeAuthStateInCookie: false,
  },
};

// Login request configuration
export const loginRequest = {
  scopes: ['User.Read', 'https://storage.azure.com/user_impersonation'],
};