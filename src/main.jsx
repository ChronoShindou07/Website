import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Inter font, stored in the site itself instead of loaded from Google Fonts
import '@fontsource/inter/400.css'
import '@fontsource/inter/400-italic.css' // journal names on the Publications page
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/inter/800.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
