import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import SubmitLead from './pages/SubmitLead'
import Analytics from './pages/Analytics'
import Outreach from './pages/Outreach'
import Pipeline from './pages/Pipeline'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="submit"    element={<SubmitLead />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="outreach"  element={<Outreach />} />
        <Route path="pipeline"  element={<Pipeline />} />
      </Route>
    </Routes>
  )
}
