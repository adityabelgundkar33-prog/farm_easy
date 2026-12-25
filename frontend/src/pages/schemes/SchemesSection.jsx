import { useParams, Navigate } from 'react-router-dom'
import SchemesPortal from './SchemesPortal'
import AdminSchemes from './AdminSchemes'

// The "schemes" sidebar slug means different things per role:
// - admin   → management interface (create/edit/delete/toggle)
// - others  → farmer-facing discovery portal
function SchemesSection() {
  const { role } = useParams()
  if (role === 'admin') return <AdminSchemes />
  if (['farmer', 'equipment_owner', 'labourer'].includes(role)) return <SchemesPortal />
  return <Navigate to="/dashboard" replace />
}

export default SchemesSection
