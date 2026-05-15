import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#1A1208',
            color: '#FFE0B2',
            fontFamily: '"Outfit", sans-serif',
            fontSize: '13px',
            border: '1px solid rgba(255,179,71,0.2)',
            borderRadius: '8px',
          },
          success: { iconTheme: { primary: '#FFB347', secondary: '#1A1208' } },
          error:   { iconTheme: { primary: '#E24B4A', secondary: '#fff' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
