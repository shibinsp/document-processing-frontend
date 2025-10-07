import React from 'react';
import { MsalProvider } from '@azure/msal-react';
import { PublicClientApplication } from '@azure/msal-browser';
import { msalConfig } from '../../config/azureConfig';

interface AuthProviderProps {
  children: React.ReactNode;
}

// Create MSAL instance
const msalInstance = new PublicClientApplication(msalConfig);

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  return (
    <MsalProvider instance={msalInstance}>
      {children}
    </MsalProvider>
  );
};

export default AuthProvider;