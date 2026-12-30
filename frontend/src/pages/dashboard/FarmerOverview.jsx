import { motion } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import {
  Tractor,
  Users,
  CalendarCheck,
  Bell,
  CloudSun,
  ScanSearch,
  Landmark,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import StatCard from "../../components/dashboard/StatCard";

const quickActions = [
  { slug: "equipment", label: "Find Equipment", icon: Tractor },
  { slug: "labour", label: "Find Labour", icon: Users },
  { slug: "schemes", label: "Government Schemes", icon: Landmark },
  { slug: "weather", label: "Check Weather", icon: CloudSun },
  { slug: "disease", label: "Detect Plant Disease", icon: ScanSearch },
];

function FarmerOverview() {
  const { role } = useParams();
  const base = `/dashboard/${role}`;

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-gradient-to-r from-green-800 to-green-600 p-8 text-white shadow-lg sm:p-10"
      >
        <p className="text-sm font-semibold uppercase tracking-widest text-green-200">
          Welcome back!
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Hello, Farmer{" "}
          <img
            src="/welcome.png"
            alt="Welcome"
            className="w-40 h-40 inline ml-5 pb-10 object-contain"
          />
        </h1>
        <p className="mt-3 max-w-xl text-green-100/90">
          Check today's weather, browse equipment and labour near you, and keep
          your crops healthy with AI disease detection.
        </p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={CalendarCheck}
          title="My Bookings"
          hint="Active & past bookings"
          accent="green"
        />
        <StatCard
          icon={Tractor}
          title="Available Equipment"
          hint="Rentable near you"
          accent="amber"
        />
        <StatCard
          icon={Users}
          title="Available Labour"
          hint="Skilled workers"
          accent="blue"
        />
        <StatCard
          icon={Bell}
          title="Unread Notifications"
          hint="Booking & scheme alerts"
          accent="purple"
        />
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-bold text-green-950">Quick Actions</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {quickActions.map((action) => (
            <Link
              key={action.slug}
              to={`${base}/${action.slug}`}
              className="group flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-green-500 hover:shadow-md"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 transition-colors group-hover:bg-green-700 group-hover:text-white">
                <action.icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold text-stone-700 group-hover:text-green-800">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Lower grid: recent activity + weather + info */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent bookings */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-green-950">Recent Bookings</h3>
            <Link
              to={`${base}/bookings`}
              className="flex items-center gap-1 text-sm font-medium text-green-700 hover:underline"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 py-10 text-center">
            <CalendarCheck className="h-10 w-10 text-stone-300" />
            <p className="mt-3 text-sm font-medium text-stone-500">
              No bookings yet
            </p>
            <p className="text-xs text-stone-400">
              Your equipment and labour bookings will appear here.
            </p>
          </div>
        </div>

        {/* Weather card */}
        <div className="rounded-2xl border border-stone-200 bg-gradient-to-br from-sky-500 to-blue-600 p-6 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">Weather</h3>
            <CloudSun className="h-6 w-6" />
          </div>
          <p className="mt-6 text-4xl font-bold">—°</p>
          <p className="text-sm text-blue-100">Live forecast connects soon</p>
          <Link
            to={`${base}/weather`}
            className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-white underline-offset-4 hover:underline"
          >
            5-day forecast <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Featured info */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-green-200 bg-green-50 p-6 sm:flex-row">
        <div className="flex items-center gap-4">
          <BookOpen className="h-8 w-8 shrink-0 text-green-700" />
          <div>
            <h3 className="font-bold text-green-950">
              Featured: Information Hub
            </h3>
            <p className="text-sm text-stone-600">
              Expert articles on crop care and modern farming.
            </p>
          </div>
        </div>
        <Link
          to={`${base}/information`}
          className="shrink-0 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-800"
        >
          Read Articles
        </Link>
      </div>
    </div>
  );
}

export default FarmerOverview;
