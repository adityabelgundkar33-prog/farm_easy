import { useState } from 'react';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/PageHeader';

export default function SettingsPage() {
  const {
    activeUser,
    switchDemoRole,
    navigate,
    resetDemoData,
    showToast,
  } = useApp();
  const [weatherAlerts, setWeatherAlerts] = useState(true);
  const [bookingAlerts, setBookingAlerts] = useState(true);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        subtitle="Manage preferences and demo workspace options."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="fe-card p-6 space-y-5">
          <h2 className="text-[17px] font-bold text-farm-text">Preferences</h2>

          <div className="space-y-3 pt-1">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-farm-text">Weather alerts</p>
                <p className="text-xs text-farm-muted">Show severe weather notices on Dashboard</p>
              </div>
              <input
                type="checkbox"
                checked={weatherAlerts}
                onChange={(e) => {
                  setWeatherAlerts(e.target.checked);
                  showToast('Weather alert preference updated (demo).');
                }}
                className="h-4 w-4 accent-farm-green"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-farm-text">Booking updates</p>
                <p className="text-xs text-farm-muted">Track pending and confirmed service requests</p>
              </div>
              <input
                type="checkbox"
                checked={bookingAlerts}
                onChange={(e) => {
                  setBookingAlerts(e.target.checked);
                  showToast('Booking notification preference updated (demo).');
                }}
                className="h-4 w-4 accent-farm-green"
              />
            </label>
          </div>
        </section>

        <section className="fe-card p-6 space-y-5">
          <h2 className="text-[17px] font-bold text-farm-text">Demo mode controls</h2>
          <p className="text-xs sm:text-sm text-farm-muted leading-relaxed">
            This frontend uses browser <code className="font-mono text-xs bg-farm-sageBg px-1.5 py-0.5 rounded">localStorage</code> to simulate authentication, bookings and listings.
          </p>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => switchDemoRole('Farmer')}
              className={activeUser?.role !== 'Admin' ? 'fe-btn-primary' : 'fe-btn-outline'}
            >
              Farmer view
            </button>
            <button
              type="button"
              onClick={() => switchDemoRole('Admin')}
              className={activeUser?.role === 'Admin' ? 'fe-btn-primary' : 'fe-btn-outline'}
            >
              Admin Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="fe-btn-outline"
            >
              Login screen
            </button>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="fe-btn-outline"
            >
              Registration screen
            </button>
          </div>

          <div className="border-t border-farm-cardBorder pt-4">
            <button
              type="button"
              onClick={resetDemoData}
              className="text-xs font-semibold text-[#8E3535] hover:underline"
            >
              Reset all sample data to defaults
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
