import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { CRMProvider } from './context/CRMProvider.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <CRMProvider>
        <App />
      </CRMProvider>
    </ThemeProvider>
  </React.StrictMode>,
)
