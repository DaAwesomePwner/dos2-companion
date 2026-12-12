import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/grimoire.css';
import './styles/saveSync.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
