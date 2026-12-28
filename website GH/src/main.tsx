import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { GlowCycleProvider } from './context/GlowCycleContext';
import './styles/tokens.css';
import './styles/global.css';
import './styles/lively.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <GlowCycleProvider>
        <App />
      </GlowCycleProvider>
    </BrowserRouter>
  </StrictMode>,
);
