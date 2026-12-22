import { useEffect, useRef, useState } from 'react'

const statusClass = { idle: 'status-idle', thinking: 'status-thinking', done: 'status-done', error: 'status-error' }
const statusLabel = { idle: 'IDLE', thinking: 'THINKING…', done: 'DONE', error: 'ERROR' }

export default function AgentPanel({ icon, bg, name, role, status = 'idle', output = '', onRun, runLabel = 'Run Agent' }) {
  const [displayed, setDisplayed] = useState('')
  const iRef = useRef(null)

  // Simulate streaming when output arrives
  useEffect(() => {
    if (!output) { setDisplayed(''); return }
    if (iRef.current) clearInterval(iRef.current)
    let i = 0
    iRef.current = setInterval(() => {
      i += 12
      setDisplayed(output.slice(0, i))
      if (i >= output.length) { clearInterval(iRef.current); setDisplayed(output) }
    }, 14)
    return () => clearInterval(iRef.current)
  }, [output])

  const placeholder = {
    idle:     `Click "${runLabel}" to activate ${name}…`,
    thinking: 'Analyzing your dataset…',
    error:    output || 'An error occurred. Check your API key.',
  }

  return (
    <div className="agent-panel">
      <div className="agent-panel-header">
        <div className="agent-avatar" style={{ background: bg }}>{icon}</div>
        <div style={{ flex: 1 }}>
          <div className="agent-name">{name}</div>
          <div className="agent-role">{role}</div>
        </div>
        <span className={`agent-status-badge ${statusClass[status] || 'status-idle'}`}>
          {statusLabel[status] || 'IDLE'}
        </span>
        {onRun && (
          <button
            className="btn btn-primary btn-sm"
            onClick={onRun}
            disabled={status === 'thinking'}
            style={{ marginLeft: 8 }}
          >
            {status === 'thinking' ? <><span className="spinner" /> Running…</> : runLabel}
          </button>
        )}
      </div>
      <div className="agent-output">
        {status === 'done' && displayed
          ? displayed
          : placeholder[status] || placeholder.idle}
        {status === 'thinking' && <span className="cursor-blink" />}
      </div>
    </div>
  )
}
