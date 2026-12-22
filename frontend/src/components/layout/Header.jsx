import { useState } from 'react'
import { useApp } from '../../context/AppContext'

export default function Header() {
  const { apiKey, setApiKey, sessionId } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [input, setInput] = useState('')
  const [err, setErr] = useState('')

  const save = () => {
    if (!input.startsWith('sk-ant')) { setErr('Key must start with sk-ant…'); return }
    setApiKey(input.trim())
    setShowModal(false)
    setErr('')
  }

  const connected = !!apiKey
  const hasData   = !!sessionId

  return (
    <>
      <header className="header">
        <div className="header-left">
          <div className="logo-hex" />
          <span className="logo-text">Data<span>Forge</span></span>
        </div>
        <div className="header-right">
          <div className="status-pill">
            <div className="status-dot" style={{ background: hasData ? 'var(--green)' : 'var(--text-3)' }} />
            {hasData ? 'Data Loaded' : 'No Data'}
          </div>
          <div className="status-pill">
            <div className="status-dot" style={{ background: connected ? 'var(--cyan)' : 'var(--red)' }} />
            {connected ? '4 Agents Ready' : 'No API Key'}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(true)}>
            ⚡ {connected ? 'Change Key' : 'Set API Key'}
          </button>
        </div>
      </header>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-title">Connect AI Agents</div>
            <div className="modal-sub">
              Enter your Anthropic API key to power all four specialized agents.<br />
              Stored in memory only — never persisted or transmitted externally.
            </div>
            <input
              className="input-field"
              type="password"
              placeholder="sk-ant-api03-…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && save()}
              autoFocus
            />
            {err && <div style={{ color: 'var(--red)', fontFamily: 'var(--font-mono)', fontSize: 11, marginBottom: 12 }}>{err}</div>}
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" onClick={save}>Connect Agents</button>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
