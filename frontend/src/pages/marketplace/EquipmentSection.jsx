import { useParams, Navigate } from 'react-router-dom'
import EquipmentMarketplace from './EquipmentMarketplace'
import MyEquipment from './MyEquipment'

// The "equipment" sidebar slug means different things per role:
// - equipment_owner → manage their own listings
// - everyone else   → browse the marketplace
function EquipmentSection() {
  const { role } = useParams()
  if (role === 'equipment_owner') return <MyEquipment />
  if (['farmer', 'labourer', 'admin'].includes(role)) return <EquipmentMarketplace />
  return <Navigate to="/dashboard" replace />
}

export default EquipmentSection
