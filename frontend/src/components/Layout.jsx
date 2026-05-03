import React from 'react'
import Sidebar from './Sidebar'
import MainChat from './MainChat'
import { BellIcon, PersonIcon, MoonIcon, SunIcon } from '@primer/octicons-react'

export default function Layout({ onLogout, theme, toggleTheme, onReturnHome }) {
  return (
    <div className="d-flex width-full height-full color-bg-default color-fg-default overflow-hidden">
      <Sidebar onReturnHome={onReturnHome} />
      <main className="d-flex flex-column flex-1 position-relative overflow-hidden color-bg-default">
        <header className="d-flex flex-justify-between flex-items-center px-4 py-3 color-bg-default border-bottom color-border-default z-2" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div className="d-flex flex-items-center gap-3">
            <button className="btn-invisible border-0 p-0" onClick={onReturnHome} style={{ cursor: 'pointer' }}>
              <img src="/Logo_G.REG.png" alt="G.REG" style={{ height: '28px', width: 'auto', objectFit: 'contain' }} />
            </button>
            <div className="border-left color-border-default height-full" style={{ height: '20px', margin: '0 8px' }}></div>
            <span className="f5 text-bold">Gemini 1.5 Pro</span>
          </div>
          
          <div className="d-flex flex-items-center gap-4">
            <div className="d-flex flex-items-center gap-3">
              {/* Progress Ring 1 */}
              <div className="d-flex flex-items-center gap-2 mr-3">
                <span className="f6 color-fg-muted text-uppercase text-bold">75% RPM</span>
              </div>
              {/* Progress Ring 2 */}
              <div className="d-flex flex-items-center gap-2">
                <span className="f6 color-fg-muted text-uppercase text-bold">35% TPM</span>
              </div>
            </div>
            
            <div className="d-flex flex-items-center gap-3">
              <button className="btn-octicon" aria-label="Toggle theme" onClick={toggleTheme}>
                {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
              </button>
              <button className="btn-octicon" aria-label="Notifications">
                <BellIcon />
              </button>
              <button className="btn-octicon" aria-label="Profile" onClick={onLogout}>
                <PersonIcon />
              </button>
            </div>
          </div>
        </header>
        
        <div className="flex-1 overflow-auto">
          <MainChat />
        </div>
      </main>
    </div>
  )
}
