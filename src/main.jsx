import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { reloadIfUpdated } from './utils/newVersion'
import { SiteLanguageProvider } from './utils/siteLanguage.jsx'

window.addEventListener('vite:preloadError', () => reloadIfUpdated())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SiteLanguageProvider>
      <App />
    </SiteLanguageProvider>
  </StrictMode>,
)
