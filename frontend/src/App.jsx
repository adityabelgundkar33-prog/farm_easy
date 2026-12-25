import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import RoleSelect from './pages/dashboard/RoleSelect'
import DashboardLayout from './layouts/DashboardLayout'
import RoleOverview from './pages/dashboard/RoleOverview'
import PlaceholderPage from './components/dashboard/PlaceholderPage'
import EquipmentSection from './pages/marketplace/EquipmentSection'
import EquipmentDetail from './pages/marketplace/EquipmentDetail'
import EquipmentForm from './pages/marketplace/EquipmentForm'
import BookingsPage from './pages/marketplace/BookingsPage'
import BookingDetail from './pages/marketplace/BookingDetail'
import LabourSection from './pages/marketplace/LabourSection'
import LabourDetail from './pages/marketplace/LabourDetail'
import LabourForm from './pages/marketplace/LabourForm'
import MyLabour from './pages/marketplace/MyLabour'
import SchemesSection from './pages/schemes/SchemesSection'
import SchemeDetail from './pages/schemes/SchemeDetail'
import SchemeForm from './pages/schemes/SchemeForm'
import WeatherSection from './pages/weather/WeatherSection'
import InfoSection from './pages/infohub/InfoSection'
import ArticleDetail from './pages/infohub/ArticleDetail'
import ArticleForm from './pages/infohub/ArticleForm'
import NotificationsPage from './pages/notifications/NotificationsPage'
import DiseaseDetect from './pages/disease/DiseaseDetect'
import DetectionHistory from './pages/disease/DetectionHistory'
import ReportDetail from './pages/disease/ReportDetail'
import AdminReviews from './pages/disease/AdminReviews'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dashboard - role preview selector */}
        <Route path="/dashboard" element={<RoleSelect />} />
        <Route path="/dashboard/:role" element={<DashboardLayout />}>
          <Route index element={<RoleOverview />} />

          {/* Equipment marketplace & management (real API) */}
          <Route path="equipment" element={<EquipmentSection />} />
          <Route path="equipment/new" element={<EquipmentForm />} />
          <Route path="equipment/:id" element={<EquipmentDetail />} />
          <Route path="equipment/:id/edit" element={<EquipmentForm />} />

          {/* Bookings (equipment + labour) */}
          <Route path="bookings" element={<BookingsPage />} />
          <Route path="bookings/:id" element={<BookingDetail />} />

          {/* Labour marketplace & profile (real API) */}
          <Route path="labour" element={<LabourSection />} />
          <Route path="labour/new" element={<LabourForm />} />
          <Route path="labour/:id" element={<LabourDetail />} />
          <Route path="labour/:id/edit" element={<LabourForm />} />
          <Route path="labour-profile" element={<MyLabour />} />
          <Route path="availability" element={<MyLabour />} />

          {/* Government schemes portal & admin management (real API) */}
          <Route path="schemes" element={<SchemesSection />} />
          <Route path="schemes/new" element={<SchemeForm />} />
          <Route path="schemes/:id" element={<SchemeDetail />} />
          <Route path="schemes/:id/edit" element={<SchemeForm />} />

          {/* Weather dashboard (real API via backend proxy) */}
          <Route path="weather" element={<WeatherSection />} />
          <Route path="information" element={<InfoSection />} />
          <Route path="information/new" element={<ArticleForm />} />
          <Route path="information/:id" element={<ArticleDetail />} />
          <Route path="information/:id/edit" element={<ArticleForm />} />

          {/* Notification centre (real API) */}
          <Route path="notifications" element={<NotificationsPage />} />

          {/* AI plant disease detection (real API - base64 image upload) */}
          <Route path="disease" element={<DiseaseDetect />} />
          <Route path="disease/history" element={<DetectionHistory />} />
          <Route path="disease/:id" element={<ReportDetail />} />

          {/* Admin expert review queue */}
          <Route path="reviews" element={<AdminReviews />} />

          {/* Everything else → labelled placeholder */}
          <Route path="*" element={<PlaceholderPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
