import { useState, useRef, useEffect } from 'react';
import { getInitials, useApp } from '../context/AppContext';
import { MenuIcon, NotificationIcon } from './Icons';

export default function Header({ onToggleMobileMenu }) {
  const { activeUser, navigate, logout, switchDemoRole, bookings } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const initials = getInitials(activeUser?.name);

  return (
    <header className="sticky top-0 z-40 h-14 bg-farm-green text-white flex items-center justify-between px-4 sm:px-5 shrink-0">
      {/* Left: Hamburger (mobile) + Logo */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="lg:hidden p-1.5 -ml-1 rounded-lg hover:bg-white/10 transition-colors"
          aria-label="Open navigation menu"
        >
          <MenuIcon className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => navigate(activeUser?.role === 'Admin' ? 'admin-dashboard' : 'dashboard')}
          className="flex items-center gap-2.5 focus:outline-none"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-farm-greenMark text-white font-bold text-base leading-none">
            F
          </span>
          <span className="text-[18px] font-bold tracking-[-0.01em] text-white">
            FarmEasy
          </span>
        </button>
      </div>

      {/* Right: Notification + User Avatar */}
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10 transition-colors"
            aria-label="Notifications"
          >
            <NotificationIcon className="w-5 h-5 text-white" />
            {pendingCount > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#F6EBD4] ring-1 ring-farm-green" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white text-farm-text border border-farm-cardBorder rounded-xl shadow-lg overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-farm-cardBorder flex items-center justify-between">
                <span className="text-sm font-semibold">Notifications</span>
                <span className="text-[11px] font-medium text-farm-muted">Demo updates</span>
              </div>
              <div className="divide-y divide-farm-cardBorder max-h-64 overflow-y-auto">
                {bookings.slice(0, 3).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate('bookings');
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-farm-sageBg/60 transition-colors"
                  >
                    <p className="text-xs font-semibold text-farm-text">{b.service}</p>
                    <p className="text-[11px] text-farm-muted mt-0.5">
                      {b.date} • Status: {b.status}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EBF1E8] text-farm-text font-bold text-xs tracking-wide hover:bg-white transition-colors"
            aria-label="Open profile menu"
            title={activeUser?.name}
          >
            {initials}
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white text-farm-text border border-farm-cardBorder rounded-xl shadow-lg py-1.5 z-50">
              <div className="px-4 py-2.5 border-b border-farm-cardBorder">
                <p className="text-sm font-semibold truncate">{activeUser?.name}</p>
                <p className="text-xs text-farm-muted truncate">{activeUser?.role} account</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('profile');
                }}
                className="w-full text-left px-4 py-2 text-sm hover:bg-farm-sageBg transition-colors"
              >
                My Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  switchDemoRole(activeUser?.role === 'Admin' ? 'Farmer' : 'Admin');
                }}
                className="w-full text-left px-4 py-2 text-sm hover:bg-farm-sageBg transition-colors"
              >
                {activeUser?.role === 'Admin' ? 'Switch to Farmer View' : 'Admin Dashboard'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('settings');
                }}
                className="w-full text-left px-4 py-2 text-sm hover:bg-farm-sageBg transition-colors"
              >
                Settings
              </button>
              <div className="my-1 border-t border-farm-cardBorder" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('login');
                }}
                className="w-full text-left px-4 py-2 text-sm text-farm-muted hover:bg-farm-sageBg transition-colors"
              >
                Login screen
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
                className="w-full text-left px-4 py-2 text-sm text-[#8E3535] hover:bg-[#FDF3F3] transition-colors"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
