import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initSecurityProtectionShield } from './utils/securityShield';

// Initialize F12 / Anti-DevTools / Anti-Inspect Shield
initSecurityProtectionShield();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
