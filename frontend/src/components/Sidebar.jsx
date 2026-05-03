import React from 'react'
import { PlusIcon, CommentDiscussionIcon, GearIcon, QuestionIcon, SearchIcon } from '@primer/octicons-react'

export default function Sidebar({ onReturnHome }) {
  return (
    <aside className="d-none d-md-flex flex-column height-full border-right color-border-default color-bg-subtle flex-shrink-0" style={{ width: '256px' }}>
      <div className="p-4 d-flex flex-items-center gap-3">
        <button className="btn-invisible border-0 p-0" onClick={onReturnHome} style={{ cursor: 'pointer' }}>
          <img src="/Logo_G.REG.png" alt="G.REG" style={{ height: '32px', width: 'auto', objectFit: 'contain' }} />
        </button>
        <div>
          <h1 className="h4 m-0 line-height-condensed">G.REG</h1>
          <p className="f6 color-fg-muted m-0 text-uppercase" style={{ letterSpacing: '1px' }}>v2.4 Enterprise</p>
        </div>
      </div>
      
      <div className="px-3 mb-4">
        <button className="btn width-full d-flex flex-justify-center flex-items-center gap-2 py-2">
          <PlusIcon /> <span className="text-bold text-uppercase f6">New Chat</span>
        </button>
      </div>
      
      <nav className="flex-1 px-2 overflow-auto d-flex flex-column gap-1">
        <div className="px-3 py-2 mt-2">
          <span className="f6 color-fg-muted text-uppercase text-bold" style={{ letterSpacing: '0.1em' }}>Recent Workspaces</span>
        </div>
        <a className="SideNav-item d-flex flex-items-center gap-2 color-fg-accent" href="#" aria-current="page">
          <SearchIcon /> <span className="f6 text-bold text-uppercase">Workspace</span>
        </a>
        
        <div className="px-3 pt-4 pb-2 mt-4">
          <span className="f6 color-fg-muted text-uppercase text-bold" style={{ letterSpacing: '0.1em' }}>History</span>
        </div>
        <div className="d-flex flex-column gap-1 px-1">
          <a className="SideNav-item d-flex flex-items-center gap-2 border-0 color-fg-default" href="#">
            <CommentDiscussionIcon className="color-fg-muted" /> <span className="f6 css-truncate css-truncate-target">API Scalability Optimization</span>
          </a>
          <a className="SideNav-item d-flex flex-items-center gap-2 border-0 color-fg-default" href="#">
            <CommentDiscussionIcon className="color-fg-muted" /> <span className="f6 css-truncate css-truncate-target">Token Limit Edge Cases</span>
          </a>
          <a className="SideNav-item d-flex flex-items-center gap-2 border-0 color-fg-default" href="#">
            <CommentDiscussionIcon className="color-fg-muted" /> <span className="f6 css-truncate css-truncate-target">Vector DB RAG Pipeline</span>
          </a>
        </div>
      </nav>
      
      <div className="mt-auto border-top color-border-default p-3 d-flex flex-column gap-1">
        <a className="SideNav-item d-flex flex-items-center gap-2 border-0 color-fg-muted" href="#">
          <GearIcon /> <span className="f6 text-bold text-uppercase">Settings</span>
        </a>
        <a className="SideNav-item d-flex flex-items-center gap-2 border-0 color-fg-muted" href="#">
          <QuestionIcon /> <span className="f6 text-bold text-uppercase">Support</span>
        </a>
      </div>
    </aside>
  )
}
