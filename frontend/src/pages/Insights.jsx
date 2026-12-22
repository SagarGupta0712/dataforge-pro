import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useApp } from '../context/AppContext'
import { runAgent, runAllAgents } from '../services/api'
import AgentPanel from '../components/ui/AgentPanel'
import StatCard from '../components/ui/StatCard'

export default function Insights() {
  const navigate = useNavigate()
  const { sessionId, apiKey, agentOutputs, agentStatus, setAgent, ingestMeta, cleanStats } = useApp()

  const runCopyBot = async () => {
    if (!apiKey) { toast.error('Set your API key first'); return }
    setAgent('copy','thinking')
    try {
      const { data } = await runAgent('copy', apiKey, sessionId)
      setAgent('copy', data.status, data.output)
    } catch(e) {
      setAgent('copy','error', 'Failed to run CopyBot')
    }
  }

  const runAll = async () => {
    if (!apiKey) { toast.error('Set your API key first'); return }
    const agents = ['feature','design','copy','dash']
    agents.forEach(a => setAgent(a,'thinking'))
    toast.loading('Running all 4 agents in parallel…', { id:'all' })
    try {
      const { data } = await runAllAgents(apiKey, sessionId)
      data.forEach(r => setAgent(r.agent, r.status, r.output))
      toast.success('All 4 agents completed!', { id:'all' })
    } catch(e) {
      agents.forEach(a => setAgent(a,'error'))
      toast.error('Some agents failed', { id:'all' })
    }
  }

  if (!sessionId) return (
    <div className="fade-in" style={{ textAlign:'center', padding:'80px 20px', color:'var(--text-3)', fontFamily:'var(--font-mono)', fontSize:13 }}>
      No data loaded. <span style={{ color:'var(--cyan)', cursor:'pointer' }} onClick={()=>navigate('/ingest')}>Upload a file first →</span>
    </div>
  )

  const stats = cleanStats || {}
  const meta  = ingestMeta  || {}

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-title">AI Insights</div>
        <div className="page-subtitle">// CopyBot narrates · All four agents collaborate</div>
      </div>

      {/* Quick stats */}
      <div className="grid-4" style={{ marginBottom:20 }}>
        <StatCard label="Records"    value={(stats.total_rows||meta.rows||0).toLocaleString()} color="cyan" />
        <StatCard label="Fields"     value={stats.column_count||meta.columns||0}               color="amber" />
        <StatCard label="Null Cells" value={(stats.null_count||0).toLocaleString()}             color="red" />
        <StatCard label="Agents"     value={Object.values(agentStatus).filter(s=>s==='done').length + ' / 4'} color="green" sub="completed" />
      </div>

      {/* CopyBot (primary) */}
      <div style={{ marginBottom:16 }}>
        <AgentPanel
          icon="✍️" bg="rgba(255,183,0,0.1)"
          name="CopyBot" role="Narrative Insights & Executive Summary Agent"
          status={agentStatus.copy||'idle'}
          output={agentOutputs.copy||''}
          onRun={runCopyBot} runLabel="Generate Insights"
        />
      </div>

      {/* Run all */}
      <div style={{ display:'flex', gap:10, marginBottom:20, flexWrap:'wrap' }}>
        <button className="btn btn-amber" onClick={runAll}
          disabled={['feature','design','copy','dash'].some(a=>agentStatus[a]==='thinking')}>
          ⚡ Run All 4 Agents
        </button>
        <button className="btn btn-ghost" onClick={()=>navigate('/dashboard')}>📊 View Dashboard →</button>
      </div>

      {/* Other three agents */}
      <div className="grid-3" style={{ marginBottom:20 }}>
        <AgentPanel icon="⚙️" bg="rgba(0,230,118,0.1)"   name="FeatureBot" role="Feature Engineering"       status={agentStatus.feature||'idle'} output={agentOutputs.feature||''} />
        <AgentPanel icon="🎨" bg="rgba(0,212,255,0.1)"   name="DesignBot"  role="Visualization Design"       status={agentStatus.design||'idle'}  output={agentOutputs.design||''}  />
        <AgentPanel icon="📈" bg="rgba(189,147,249,0.1)" name="DashBot"    role="Dashboard Architecture"     status={agentStatus.dash||'idle'}    output={agentOutputs.dash||''}    />
      </div>

      {/* Narrative output highlighted */}
      {agentOutputs.copy && (
        <div className="insight-block fade-in">
          <div style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--cyan)', marginBottom:10, letterSpacing:'0.08em' }}>EXECUTIVE REPORT — COPYBOT</div>
          <div style={{ whiteSpace:'pre-wrap', lineHeight:1.8, fontSize:13 }}>{agentOutputs.copy}</div>
        </div>
      )}
    </div>
  )
}
