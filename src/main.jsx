import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { SiteProvider } from './context/SiteContext';
import { DreamTourProvider } from './context/DreamTourContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <SiteProvider>
        <DreamTourProvider>
          <App />
        </DreamTourProvider>
      </SiteProvider>
    </BrowserRouter>
  </React.StrictMode>
);
