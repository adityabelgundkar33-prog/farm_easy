import { useParams, Navigate } from 'react-router-dom'
import FarmerOverview from './FarmerOverview'
import MerchantOverview from './MerchantOverview'
import LabourerOverview from './LabourerOverview'
import AdminOverview from './AdminOverview'

// Picks the correct overview page based on the :role URL param.
const OVERVIEWS = {
  farmer: FarmerOverview,
  equipment_owner: MerchantOverview,
  labourer: LabourerOverview,
  admin: AdminOverview,
}

function RoleOverview() {
  const { role } = useParams()
  const Overview = OVERVIEWS[role]

  if (!Overview) {
    return <Navigate to="/dashboard" replace />
  }
  return <Overview />
}

export default RoleOverview
