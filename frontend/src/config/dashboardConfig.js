import {
  LayoutDashboard, Tractor, Users, CalendarCheck, CalendarClock,
  Landmark, CloudSun, BookOpen, ScanSearch, Bell, User, Package,
  Contact, ToggleLeft, ClipboardCheck,
} from 'lucide-react'

// Role-based dashboard configuration.
// Roles match the backend User model enum exactly:
// farmer | equipment_owner | labourer | admin
export const ROLES = {
  farmer: {
    label: 'Farmer',
    description: 'Book equipment & labour, check weather, detect diseases, discover schemes',
  },
  equipment_owner: {
    label: 'Equipment Owner',
    description: 'Manage equipment listings and respond to booking requests',
  },
  labourer: {
    label: 'Labourer',
    description: 'Manage your labour profile and track booking requests',
  },
  admin: {
    label: 'Admin',
    description: 'Manage schemes, information hub and expert reviews',
  },
}

// Sidebar menus per role. `slug` maps to a sub-page under /dashboard/<role>/<slug>
export const MENUS = {
  farmer: [
    { slug: 'overview', label: 'Overview', icon: LayoutDashboard },
    { slug: 'equipment', label: 'Equipment', icon: Tractor },
    { slug: 'labour', label: 'Labour', icon: Users },
    { slug: 'bookings', label: 'My Bookings', icon: CalendarCheck },
    { slug: 'schemes', label: 'Government Schemes', icon: Landmark },
    { slug: 'weather', label: 'Weather', icon: CloudSun },
    { slug: 'information', label: 'Information Hub', icon: BookOpen },
    { slug: 'disease', label: 'Disease Detection', icon: ScanSearch },
    { slug: 'notifications', label: 'Notifications', icon: Bell },
    { slug: 'profile', label: 'My Profile', icon: User },
  ],
  equipment_owner: [
    { slug: 'overview', label: 'Overview', icon: LayoutDashboard },
    { slug: 'equipment', label: 'My Equipment', icon: Package },
    { slug: 'bookings', label: 'Booking Requests', icon: CalendarClock },
    { slug: 'notifications', label: 'Notifications', icon: Bell },
    { slug: 'profile', label: 'My Profile', icon: User },
  ],
  labourer: [
    { slug: 'overview', label: 'Overview', icon: LayoutDashboard },
    { slug: 'labour-profile', label: 'My Labour Profile', icon: Contact },
    { slug: 'bookings', label: 'Booking Requests', icon: CalendarCheck },
    { slug: 'availability', label: 'Availability', icon: ToggleLeft },
    { slug: 'notifications', label: 'Notifications', icon: Bell },
    { slug: 'profile', label: 'My Profile', icon: User },
  ],
  admin: [
    { slug: 'overview', label: 'Overview', icon: LayoutDashboard },
    { slug: 'schemes', label: 'Government Schemes', icon: Landmark },
    { slug: 'information', label: 'Information Hub', icon: BookOpen },
    { slug: 'reviews', label: 'Disease Reviews', icon: ClipboardCheck },
    { slug: 'notifications', label: 'Notifications', icon: Bell },
  ],
}

// Titles/descriptions for placeholder sub-pages (everything except overview)
export const SUB_PAGES = {
  equipment: { title: 'Equipment', description: 'Browse rental equipment from verified owners near you.' },
  labour: { title: 'Labour', description: 'Find skilled farm labourers by location and wage.' },
  bookings: { title: 'Bookings', description: 'Create, track and manage your equipment and labour bookings.' },
  schemes: { title: 'Government Schemes', description: 'Discover central and state schemes you are eligible for.' },
  weather: { title: 'Weather', description: 'Live weather and 5-day forecast for your area.' },
  information: { title: 'Information Hub', description: 'Expert articles on crops, pests and farming techniques.' },
  disease: { title: 'Plant Disease Detection', description: 'Upload a leaf photo for AI-assisted diagnosis.' },
  notifications: { title: 'Notifications', description: 'Booking updates, scheme alerts and system messages.' },
  profile: { title: 'My Profile', description: 'Update your name, phone, address and profile photo.' },
  'labour-profile': { title: 'My Labour Profile', description: 'Your skills, experience, daily wage and availability.' },
  availability: { title: 'Availability', description: 'Toggle whether you are available for work.' },
  reviews: { title: 'Disease Detection Reviews', description: 'Review plant disease reports submitted by farmers.' },
}
