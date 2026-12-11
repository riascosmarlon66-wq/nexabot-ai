import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import BusinessQr from './pages/BusinessQr'
import DemoChat from './pages/DemoChat'
import EntryChat from './pages/EntryChat'
import Index from './pages/Index'
import './index.css'

const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/'

let Page = Index

if (normalizedPath === '/demo') {
  Page = DemoChat
} else if (normalizedPath.startsWith('/qr/')) {
  Page = BusinessQr
} else if (normalizedPath.startsWith('/chat/')) {
  Page = EntryChat
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
