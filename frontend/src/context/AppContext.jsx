import { createContext, useContext, useState, useCallback } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [sessionId,   setSessionId]   = useState(null)
  const [fileName,    setFileName]    = useState('')
  const [apiKey,      setApiKey]      = useState('')
  const [ingestMeta,  setIngestMeta]  = useState(null)   // { rows, columns, column_stats, preview }
  const [cleanStats,  setCleanStats]  = useState(null)
  const [edaData,     setEdaData]     = useState(null)
  const [dashData,    setDashData]    = useState(null)
  const [agentOutputs,setAgentOutputs]= useState({})     // { feature, design, copy, dash }
  const [agentStatus, setAgentStatus] = useState({})     // { feature: 'idle'|'thinking'|'done'|'error' }

  const setAgent = useCallback((name, status, output) => {
    setAgentStatus(p => ({ ...p, [name]: status }))
    if (output !== undefined)
      setAgentOutputs(p => ({ ...p, [name]: output }))
  }, [])

  const reset = useCallback(() => {
    setSessionId(null); setFileName(''); setIngestMeta(null)
    setCleanStats(null); setEdaData(null); setDashData(null)
    setAgentOutputs({}); setAgentStatus({})
  }, [])

  return (
    <AppContext.Provider value={{
      sessionId, setSessionId,
      fileName,  setFileName,
      apiKey,    setApiKey,
      ingestMeta,setIngestMeta,
      cleanStats, setCleanStats,
      edaData,   setEdaData,
      dashData,  setDashData,
      agentOutputs, agentStatus,
      setAgent, reset,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be inside AppProvider')
  return ctx
}
