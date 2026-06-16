import React from 'react';
import ReactDOM from 'react-dom/client';
import { configureHost } from '@on-dev/dash-chat';
import App from './App';
import { showToast } from './lib/toast';
import './index.css';

// Surface browser-only host-navigation fallbacks as a toast (the SDK renders no UI itself).
configureHost({ onFallback: (_route, hint) => showToast(hint) });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
