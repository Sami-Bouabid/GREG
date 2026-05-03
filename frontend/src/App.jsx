import { useState, useEffect } from 'react'
import Login from './components/Login'
import Layout from './components/Layout'
import LandingPage from './components/LandingPage'

function App() {
  const [isLanding, setIsLanding] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [theme, setTheme] = useState('dark')

  useEffect(() => {
    document.documentElement.setAttribute('data-color-mode', theme)
    document.documentElement.setAttribute('data-dark-theme', theme === 'dark' ? 'dark' : 'light')
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  return (
    <>
      {isLanding ? (
        <LandingPage onEnter={() => setIsLanding(false)} />
      ) : isLoggedIn ? (
        <Layout onLogout={() => setIsLoggedIn(false)} theme={theme} toggleTheme={toggleTheme} onReturnHome={() => { setIsLoggedIn(false); setIsLanding(true); }} />
      ) : (
        <Login onLogin={() => setIsLoggedIn(true)} onReturnHome={() => setIsLanding(true)} />
      )}
    </>
  )
}

export default App
