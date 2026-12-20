import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  DEMO_USERS,
  INITIAL_BOOKINGS,
  INITIAL_EQUIPMENT,
  INITIAL_LABORERS,
  INITIAL_MARKETPLACE,
  INITIAL_TRANSPORT_REQUESTS,
} from '../data/sampleData';

const STORAGE_KEYS = {
  users: 'farmeasy_users_v1',
  session: 'farmeasy_session_v1',
  bookings: 'farmeasy_bookings_v1',
  equipment: 'farmeasy_equipment_v1',
  marketplace: 'farmeasy_marketplace_v1',
  transport: 'farmeasy_transport_v1',
  laborPosts: 'farmeasy_labor_posts_v1',
  expertRequests: 'farmeasy_expert_requests_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

const VALID_PAGES = new Set([
  'home',
  'dashboard',
  'rental-services',
  'equipment-details',
  'marketplace',
  'weather',
  'labor-services',
  'bookings',
  'transportation',
  'info-hub',
  'govt-schemes',
  'expert-assistance',
  'profile',
  'login',
  'register',
  'admin-dashboard',
  'settings',
  'help-support',
]);

function getInitialRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  return VALID_PAGES.has(hash) ? hash : null;
}

export function getInitials(name = 'User') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getFirstName(name = 'Farmer') {
  return name.trim().split(/\s+/)[0] || 'Farmer';
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [users, setUsers] = useState(() => readStorage(STORAGE_KEYS.users, DEMO_USERS));
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.session, null);
    if (saved) return saved;
    return DEMO_USERS[0];
  });
  const [activePage, setActivePage] = useState(() => {
    const route = getInitialRoute();
    if (route) return route;
    if (!window.location.hash) return 'home';
    const saved = readStorage(STORAGE_KEYS.session, null);
    if (saved?.role === 'Admin') return 'admin-dashboard';
    return 'dashboard';
  });
  const [selectedEquipmentId, setSelectedEquipmentId] = useState(INITIAL_EQUIPMENT[0].id);
  const [equipment, setEquipment] = useState(() => readStorage(STORAGE_KEYS.equipment, INITIAL_EQUIPMENT));
  const [marketplace, setMarketplace] = useState(() => readStorage(STORAGE_KEYS.marketplace, INITIAL_MARKETPLACE));
  const [bookings, setBookings] = useState(() => readStorage(STORAGE_KEYS.bookings, INITIAL_BOOKINGS));
  const [laborers] = useState(INITIAL_LABORERS);
  const [laborPosts, setLaborPosts] = useState(() => readStorage(STORAGE_KEYS.laborPosts, []));
  const [transportRequests, setTransportRequests] = useState(() =>
    readStorage(STORAGE_KEYS.transport, INITIAL_TRANSPORT_REQUESTS)
  );
  const [expertRequests, setExpertRequests] = useState(() =>
    readStorage(STORAGE_KEYS.expertRequests, [])
  );
  const [toast, setToast] = useState(null);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.users, users);
  }, [users]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.session, currentUser);
  }, [currentUser]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.bookings, bookings);
  }, [bookings]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.equipment, equipment);
  }, [equipment]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.marketplace, marketplace);
  }, [marketplace]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.transport, transportRequests);
  }, [transportRequests]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.laborPosts, laborPosts);
  }, [laborPosts]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.expertRequests, expertRequests);
  }, [expertRequests]);

  useEffect(() => {
    const onHashChange = () => {
      const route = getInitialRoute();
      if (route) {
        setActivePage(route);
      } else if (!window.location.hash) {
        setActivePage('home');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const navigate = useCallback((page, options = {}) => {
    if (!VALID_PAGES.has(page)) return;
    if (options.equipmentId) {
      setSelectedEquipmentId(options.equipmentId);
    }
    setActivePage(page);
    if (window.location.hash !== `#/${page}`) {
      window.location.hash = `#/${page}`;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const login = (identifier, password) => {
    const cleaned = identifier.trim().toLowerCase();
    const match = users.find(
      (u) =>
        u.email.toLowerCase() === cleaned ||
        u.mobile.replace(/\s+/g, '').toLowerCase() === cleaned.replace(/\s+/g, '')
    );

    if (!match) {
      return { ok: false, error: 'No demo account found for that mobile number or email.' };
    }
    if (match.password && match.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    setCurrentUser(match);
    showToast(`Welcome back, ${getFirstName(match.name)}! (Demo login)`);
    navigate(match.role === 'Admin' ? 'admin-dashboard' : 'dashboard');
    return { ok: true };
  };

  const register = (formData) => {
    const emailLower = formData.email.trim().toLowerCase();
    const exists = users.some((u) => u.email.toLowerCase() === emailLower);
    if (exists) {
      return { ok: false, error: 'An account with this email already exists in demo storage.' };
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: formData.name.trim(),
      mobile: formData.mobile.trim(),
      email: formData.email.trim(),
      password: formData.password,
      role: formData.role || 'Farmer',
      memberSince: String(new Date().getFullYear()),
      location: formData.location.trim() || 'Margao, Goa',
      farmSize: '2.5 acres',
      primaryCrop: 'Paddy',
    };

    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    showToast(`Account created for ${newUser.name}! (Demo mode)`);
    navigate(newUser.role === 'Admin' ? 'admin-dashboard' : 'dashboard');
    return { ok: true };
  };

  const logout = () => {
    setCurrentUser(null);
    showToast('You have signed out of the demo session.');
    navigate('login');
  };

  const updateProfile = (updates) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    showToast('Profile updated in demo storage.');
  };

  const switchDemoRole = (role) => {
    if (role === 'Admin') {
      const adminUser = users.find((u) => u.role === 'Admin') || DEMO_USERS[1];
      setCurrentUser(adminUser);
      navigate('admin-dashboard');
      showToast('Switched to Admin demo view.');
    } else {
      const farmerUser = users.find((u) => u.role === 'Farmer') || DEMO_USERS[0];
      setCurrentUser(farmerUser);
      navigate('dashboard');
      showToast('Switched to Farmer demo view.');
    }
  };

  const addBooking = (booking) => {
    const newItem = {
      id: `BK-${1030 + bookings.length}`,
      requestDate: 'Today',
      tab: 'Upcoming',
      status: 'Pending',
      user: currentUser ? `${getFirstName(currentUser.name)} ${currentUser.name.split(' ')[1]?.[0] || ''}.`.trim() : 'Farmer',
      ...booking,
    };
    setBookings((prev) => [newItem, ...prev]);
    showToast(`Demo booking added: ${newItem.service}`);
    return newItem;
  };

  const updateBookingStatus = (id, status, tab) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, status, tab: tab || (status === 'Cancelled' ? 'Cancelled' : status === 'Completed' ? 'Past' : 'Upcoming') } : b
      )
    );
    showToast(`Booking ${id} marked as ${status} (demo).`);
  };

  const addEquipmentListing = (item) => {
    const fallbackImg = INITIAL_EQUIPMENT[0].image;
    const newItem = {
      id: `eq-${Date.now()}`,
      available: true,
      verified: true,
      owner: currentUser?.name || 'Local Farmer',
      ownerPhone: currentUser?.mobile || '+91 98765 00000',
      condition: 'Good',
      fuel: 'Diesel',
      image: item.image || fallbackImg,
      gallery: [item.image || fallbackImg, ...INITIAL_EQUIPMENT[0].gallery.slice(1, 4)],
      ...item,
    };
    setEquipment((prev) => [newItem, ...prev]);
    showToast(`Demo listing "${newItem.name}" added.`);
  };

  const addMarketplaceProduct = (product) => {
    const fallbackImg = INITIAL_MARKETPLACE[0].image;
    const newProduct = {
      id: `mk-${Date.now()}`,
      verified: true,
      inArea: true,
      seller: currentUser?.name || 'Local Seller',
      location: currentUser?.location || 'Margao, Goa',
      image: product.image || fallbackImg,
      ...product,
    };
    setMarketplace((prev) => [newProduct, ...prev]);
    showToast(`Demo product "${newProduct.name}" listed.`);
  };

  const addLaborPost = (post) => {
    const newPost = {
      id: `lp-${Date.now()}`,
      createdAt: new Date().toLocaleDateString('en-IN'),
      ...post,
    };
    setLaborPosts((prev) => [newPost, ...prev]);
    addBooking({
      service: `Labor – ${post.workType}`,
      category: 'Labor',
      date: 'Scheduled soon',
      amount: Number(post.workers || 1) * 600,
      status: 'Pending',
    });
  };

  const addTransportRequest = (req) => {
    const newReq = {
      id: `TR-${104 + transportRequests.length}`,
      title: req.transportType || 'Transport request',
      route: `${req.pickup} → ${req.delivery}`,
      date: req.date || 'Pending schedule',
      loadType: req.loadType || 'Equipment',
      amount: req.loadType === 'Produce' ? 1400 : 1950,
      status: 'Pending',
    };
    setTransportRequests((prev) => [newReq, ...prev]);
    showToast('Demo transport request saved locally.');
  };

  const addExpertRequest = (req) => {
    const newReq = {
      id: `EX-${Date.now()}`,
      createdAt: new Date().toLocaleDateString('en-IN'),
      status: 'Pending',
      ...req,
    };
    setExpertRequests((prev) => [newReq, ...prev]);
    showToast('Demo assistance request logged locally.');
  };

  const resetDemoData = () => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    setUsers(DEMO_USERS);
    setCurrentUser(DEMO_USERS[0]);
    setEquipment(INITIAL_EQUIPMENT);
    setMarketplace(INITIAL_MARKETPLACE);
    setBookings(INITIAL_BOOKINGS);
    setTransportRequests(INITIAL_TRANSPORT_REQUESTS);
    setLaborPosts([]);
    setExpertRequests([]);
    showToast('All demo data reset to defaults.');
    navigate('dashboard');
  };

  const selectedEquipment =
    equipment.find((item) => item.id === selectedEquipmentId) || equipment[0];

  const activeUser = currentUser || DEMO_USERS[0];

  return (
    <AppContext.Provider
      value={{
        users,
        currentUser,
        activeUser,
        activePage,
        navigate,
        login,
        register,
        logout,
        updateProfile,
        switchDemoRole,
        equipment,
        selectedEquipment,
        setSelectedEquipmentId,
        addEquipmentListing,
        marketplace,
        addMarketplaceProduct,
        bookings,
        addBooking,
        updateBookingStatus,
        laborers,
        laborPosts,
        addLaborPost,
        transportRequests,
        addTransportRequest,
        expertRequests,
        addExpertRequest,
        toast,
        setToast,
        showToast,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
