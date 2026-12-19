import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { createLogger } from './lib/logger';
import './index.css';

const log = createLogger('window');
window.addEventListener('unhandledrejection', (e) => log.error('unhandled promise rejection', { reason: String(e.reason) }));
window.addEventListener('error', (e) => log.error('uncaught error', { message: e.message }));

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
