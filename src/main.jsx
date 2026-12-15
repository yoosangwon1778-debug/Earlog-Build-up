import { BrowserRouter } from 'react-router-dom'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/variables.css'
import './styles/base.css'
import { RecordsProvider } from './contexts/RecordsContext'
import App from './App.jsx'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <RecordsProvider>
        <App />
      </RecordsProvider>
    </BrowserRouter>
  </StrictMode>,
)
