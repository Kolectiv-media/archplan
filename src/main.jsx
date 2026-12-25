import React, { useState, useEffect, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth.jsx'
import { ThemeProvider } from './hooks/useTheme.jsx'
import App from './App.jsx'
import MobileApp from './MobileApp.jsx'
import './styles/global.css'

const OfertaClient = lazy(() => import('./oferte/OfertaClient.jsx'))

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(regs => regs.forEach(r => r.unregister()))
}

const isMobileDevice = () =>
  /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
  window.innerWidth < 768

function Root() {
  const [mobile, setMobile] = useState(isMobileDevice)
  useEffect(() => {
    let timer
    const handler = () => {
      clearTimeout(timer)
      timer = setTimeout(() => setMobile(isMobileDevice()), 150)
    }
    window.addEventListener('resize', handler)
    return () => {
      window.removeEventListener('resize', handler)
      clearTimeout(timer)
    }
  }, [])
  if (window.location.pathname.startsWith('/o/')) return <Suspense fallback={null}><OfertaClient /></Suspense>
  // Client view pages render via App regardless of device (SharedView is already responsive)
  const isClientView = window.location.pathname.startsWith('/c/')
  return (mobile && !isClientView) ? <MobileApp /> : <App />
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <ThemeProvider>
        <Root />
      </ThemeProvider>
    </AuthProvider>
  </BrowserRouter>
)
