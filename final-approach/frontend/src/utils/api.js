import axios from 'axios'

function resolveBaseURL() {
  const raw = import.meta.env.VITE_API_URL?.trim()
  if (!raw) return '/api'

  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  const normalized = withProtocol.replace(/\/+$/, '')
  return normalized.endsWith('/api') ? normalized : `${normalized}/api`
}

const api = axios.create({
  baseURL: resolveBaseURL(),
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg =
      err.response?.data?.error ||
      err.response?.data?.errors ||
      err.message ||
      'An unexpected error occurred'
    return Promise.reject({ ...err, friendlyMessage: msg })
  }
)

// Leads
export const fetchLeads  = (params) => api.get('/leads', { params })
export const fetchLead   = (id)     => api.get(`/leads/${id}`)
export const createLead  = (data)   => api.post('/leads', data)
export const updateStatus= (id, status) => api.patch(`/leads/${id}/status`, { status })
export const updatePriority = (id, priority) => api.patch(`/leads/${id}/priority`, { priority })
export const updateFollowup = (id, next_followup_at) => api.patch(`/leads/${id}/followup`, { next_followup_at })
export const deleteLead  = (id)     => api.delete(`/leads/${id}`)
export const generateAI  = (id, force = false) => api.post(`/leads/${id}/ai`, { force })
export const fetchStats  = ()       => api.get('/stats')
export const fetchNotes = (id) => api.get(`/leads/${id}/notes`)
export const addNote = (id, note) => api.post(`/leads/${id}/notes`, { note })
export const fetchActivities = (id) => api.get(`/leads/${id}/activities`)

export default api
