import { useParams, Navigate } from 'react-router-dom'
import LabourMarketplace from './LabourMarketplace'
import MyLabour from './MyLabour'

// The "labour" sidebar slug means different things per role:
// - labourer → manage their own single labour profile
// - farmer / admin → browse the labour marketplace
function LabourSection() {
  const { role } = useParams()
  if (role === 'labourer') return <MyLabour />
  if (['farmer', 'admin', 'equipment_owner'].includes(role)) return <LabourMarketplace />
  return <Navigate to="/dashboard" replace />
}

export default LabourSection
