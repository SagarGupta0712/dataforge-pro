import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8000', timeout: 60000 })

// ── Data endpoints ─────────────────────────────────────────────────────────────
export const uploadFile = (file, onProgress) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/data/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress,
  })
}

export const getPreview    = (sid, n = 20) => api.get(`/data/preview/${sid}?n=${n}`)
export const getStats      = (sid)         => api.get(`/data/stats/${sid}`)
export const cleanData     = (sid, ops)    => api.post(`/data/clean/${sid}`, { operations: ops, session_id: sid })

// ── Analysis endpoints ─────────────────────────────────────────────────────────
export const getEDA        = (sid)         => api.get(`/analysis/eda/${sid}`)
export const getDashboard  = (sid)         => api.get(`/analysis/dashboard/${sid}`)

// ── Agent endpoints ────────────────────────────────────────────────────────────
export const runAgent      = (agent, apiKey, sid, extra = '') =>
  api.post('/agents/run', { agent, api_key: apiKey, session_id: sid, extra_context: extra })

export const runAllAgents  = (apiKey, sid) =>
  api.post('/agents/run-all', { agent: 'all', api_key: apiKey, session_id: sid })

export default api
