import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Shared UI first, so page stylesheets can build on it.
import './styles/ui.css';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
