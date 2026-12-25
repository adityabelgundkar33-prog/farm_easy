import { useParams, Navigate } from 'react-router-dom'
import InfoHub from './InfoHub'
import AdminArticles from './AdminArticles'

// The "information" sidebar slug means different things per role:
// - admin   → content management (create/edit/publish/delete)
// - others  → reader-facing Information Hub
function InfoSection() {
  const { role } = useParams()
  if (role === 'admin') return <AdminArticles />
  if (['farmer', 'equipment_owner', 'labourer'].includes(role)) return <InfoHub />
  return <Navigate to="/dashboard" replace />
}

export default InfoSection
