import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AppStoreProvider } from './store/AppStore'
import { LanguageProvider } from './i18n/LanguageProvider'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      {/* Language sits outermost: switching it re-renders the app in place,
          so onboarding state below is never remounted and the tour keeps
          whichever stop it was on. */}
      <LanguageProvider>
        <AppStoreProvider>
          <App />
        </AppStoreProvider>
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
