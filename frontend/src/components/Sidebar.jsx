import { useApp } from '../context/AppContext';
import {
  ArrowUpRightIcon,
  CloseIcon,
  DiamondIcon,
  EquipmentIcon,
  HomeIcon,
  InfoColumnsIcon,
  ListIcon,
  PhoneIcon,
  SchemesGridIcon,
  SunIcon,
  UsersIcon,
} from './Icons';

const PRIMARY_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: HomeIcon },
  { id: 'rental-services', label: 'Rental Services', icon: EquipmentIcon },
  { id: 'marketplace', label: 'Marketplace', icon: DiamondIcon },
  { id: 'weather', label: 'Weather', icon: SunIcon },
  { id: 'labor-services', label: 'Labor Services', icon: UsersIcon },
  { id: 'bookings', label: 'Bookings & Schedule', icon: ListIcon },
  { id: 'transportation', label: 'Transportation', icon: ArrowUpRightIcon },
  { id: 'info-hub', label: 'Info Hub', icon: InfoColumnsIcon },
  { id: 'govt-schemes', label: 'Government Schemes', icon: SchemesGridIcon },
  { id: 'expert-assistance', label: 'Expert Assistance', icon: PhoneIcon },
];

const SECONDARY_ITEMS = [
  { id: 'settings', label: 'Settings' },
  { id: 'help-support', label: 'Help & Support' },
];

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const { activePage, navigate } = useApp();

  const resolvedActive =
    activePage === 'equipment-details'
      ? 'rental-services'
      : activePage === 'admin-dashboard'
        ? ''
        : activePage;

  const handleSelect = (id) => {
    navigate(id);
    onCloseMobile?.();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-farm-sageBg px-3 py-4 select-none">
      {/* Mobile drawer top bar */}
      <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-farm-sageBorder lg:hidden">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-farm-green text-white font-bold text-sm">
            F
          </span>
          <span className="font-bold text-farm-text">FarmEasy</span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="p-1.5 rounded-lg text-farm-muted hover:bg-farm-sageActive"
          aria-label="Close navigation menu"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex flex-col gap-1" aria-label="Main navigation">
        {PRIMARY_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = resolvedActive === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-[13.5px] text-left transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-farm-sageActive text-farm-greenDark font-semibold'
                  : 'text-[#39423B] hover:bg-farm-sageActive/60 font-medium'
              }`}
            >
              <Icon
                className={`w-[17px] h-[17px] shrink-0 ${
                  isActive ? 'text-farm-greenDark' : 'text-[#4E5950]'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="my-4 mx-2 border-t border-farm-sageBorder" />

      <div className="flex flex-col gap-1">
        {SECONDARY_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full px-3.5 py-2 rounded-lg text-[13.5px] text-left transition-colors ${
                isActive
                  ? 'bg-farm-sageActive text-farm-greenDark font-semibold'
                  : 'text-[#606A61] hover:bg-farm-sageActive/60 font-medium'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[236px] shrink-0 bg-farm-sageBg min-h-[calc(100vh-3.5rem)] border-r border-farm-sageBorder/70">
        <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">
          {navContent}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[256px] max-w-[82vw] h-full bg-farm-sageBg shadow-xl overflow-y-auto">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
