import React from 'react';
import { useMsal } from '@azure/msal-react';
import { loginRequest } from '../../config/azureConfig';

interface LoginButtonProps {
  className?: string;
}

const LoginButton: React.FC<LoginButtonProps> = ({ className }) => {
  const { instance, accounts } = useMsal();

  const handleLogin = () => {
    instance.loginPopup(loginRequest).catch(e => {
      console.error('Login failed:', e);
    });
  };

  const handleLogout = () => {
    instance.logoutPopup({
      postLogoutRedirectUri: '/',
      mainWindowRedirectUri: '/'
    });
  };

  const isAuthenticated = accounts.length > 0;

  return (
    <div className={className}>
      {isAuthenticated ? (
        <div className="auth-container">
          <span className="user-info">
            Welcome, {accounts[0].name || accounts[0].username}
          </span>
          <button 
            onClick={handleLogout}
            className="logout-button"
          >
            Sign Out
          </button>
        </div>
      ) : (
        <button 
          onClick={handleLogin}
          className="login-button"
        >
          Sign In with Microsoft
        </button>
      )}
    </div>
  );
};

export default LoginButton;