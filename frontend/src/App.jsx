import { AppProvider, useApp } from './context/AppContext';
import MainLayout from './layouts/MainLayout';
import Toast from './components/Toast';

import DashboardPage from './pages/DashboardPage';
import RentalServicesPage from './pages/RentalServicesPage';
import EquipmentDetailsPage from './pages/EquipmentDetailsPage';
import MarketplacePage from './pages/MarketplacePage';
import WeatherPage from './pages/WeatherPage';
import LaborServicesPage from './pages/LaborServicesPage';
import BookingsPage from './pages/BookingsPage';
import TransportationPage from './pages/TransportationPage';
import InfoHubPage from './pages/InfoHubPage';
import GovtSchemesPage from './pages/GovtSchemesPage';
import ExpertAssistancePage from './pages/ExpertAssistancePage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import SettingsPage from './pages/SettingsPage';
import HelpSupportPage from './pages/HelpSupportPage';
import LandingPage from './pages/LandingPage';

function AppRouter() {
  const { activePage, toast, setToast } = useApp();

  if (activePage === 'home') {
    return (
      <>
        <LandingPage />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  if (activePage === 'login') {
    return (
      <>
        <LoginPage />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  if (activePage === 'register') {
    return (
      <>
        <RegisterPage />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'rental-services':
        return <RentalServicesPage />;
      case 'equipment-details':
        return <EquipmentDetailsPage />;
      case 'marketplace':
        return <MarketplacePage />;
      case 'weather':
        return <WeatherPage />;
      case 'labor-services':
        return <LaborServicesPage />;
      case 'bookings':
        return <BookingsPage />;
      case 'transportation':
        return <TransportationPage />;
      case 'info-hub':
        return <InfoHubPage />;
      case 'govt-schemes':
        return <GovtSchemesPage />;
      case 'expert-assistance':
        return <ExpertAssistancePage />;
      case 'profile':
        return <ProfilePage />;
      case 'admin-dashboard':
        return <AdminDashboardPage />;
      case 'settings':
        return <SettingsPage />;
      case 'help-support':
        return <HelpSupportPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <>
      <MainLayout>{renderPage()}</MainLayout>
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
