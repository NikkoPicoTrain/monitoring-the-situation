import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import { I18nProvider } from './i18n/I18nContext';
import './index.css';
import './features/newPanels.css';

const initialPath = window.location.pathname;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <I18nProvider>
      <AuthProvider>
        <App initialPath={initialPath} />
      </AuthProvider>
    </I18nProvider>
  </React.StrictMode>
);
