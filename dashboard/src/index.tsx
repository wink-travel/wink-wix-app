/**
 * Entry point for the Wink Travel Wix Dashboard extension.
 *
 * In the Wix runtime this file is loaded as a Dashboard page component.
 * The default export must be a React component.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App.js';

const rootElement = document.getElementById('root');
if (rootElement === null) {
  throw new Error('Root element #root not found in the document');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
