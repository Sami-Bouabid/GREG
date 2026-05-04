import { useState, useEffect } from 'react'
import Login from './components/Login'
import Layout from './components/Layout'
import LandingPage from './components/LandingPage'
import { getAuthToken, clearAuthToken } from './lib/api'

function App() {
  const [isLanding, setIsLanding] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [theme, setTheme] = useState('dark')

  useEffect(() => {
    // Re-apply theme whenever the view or the theme changes
    // This ensures LandingPage's forced dark mode doesn't persist
    document.documentElement.setAttribute('data-color-mode', theme)
    document.documentElement.setAttribute('data-dark-theme', 'dark')
    document.documentElement.setAttribute('data-light-theme', 'light')
  }, [theme, isLanding, isLoggedIn])

  useEffect(() => {
    // Check initial auth state
    if (getAuthToken()) {
      setIsLoggedIn(true)
      setIsLanding(false)
    }
  }, [])

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  const handleLogout = () => {
    clearAuthToken();
    setIsLoggedIn(false);
  }

  return (
    <>
      {isLanding ? (
        <LandingPage onEnter={() => setIsLanding(false)} />
      ) : isLoggedIn ? (
        <Layout 
          onLogout={handleLogout} 
          theme={theme} 
          toggleTheme={toggleTheme} 
          onReturnHome={() => { handleLogout(); setIsLanding(true); }} 
        />
      ) : (
        <Login onLogin={() => setIsLoggedIn(true)} onReturnHome={() => setIsLanding(true)} />
      )}
    </>
  )
}

export default App
