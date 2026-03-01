import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import PrivacyPolicy from './pages/PrivacyPolicy';
import { AuthProvider } from './contexts/AuthContext';
import { I18nProvider } from './i18n/I18nContext';
import './index.css';
import './features/newPanels.css';

const isPrivacyPage = window.location.pathname === '/privacy';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isPrivacyPage ? (
      <PrivacyPolicy />
    ) : (
      <I18nProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </I18nProvider>
    )}
  </React.StrictMode>
);
