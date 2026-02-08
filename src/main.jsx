import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { initializeData } from './utils/localStorage';

// Initialize localStorage data
initializeData();

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
