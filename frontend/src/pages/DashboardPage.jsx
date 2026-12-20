import { getFirstName, useApp } from '../context/AppContext';
import { WEATHER_BY_CITY } from '../data/sampleData';
import {
  ArrowRightIcon,
  DiamondIcon,
  EquipmentIcon,
  SchemesGridIcon,
  UsersIcon,
} from '../components/Icons';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const { activeUser, navigate, bookings } = useApp();
  const firstName = getFirstName(activeUser?.name);
  const city = WEATHER_BY_CITY[activeUser?.location] ? activeUser.location : 'Margao, Goa';
  const weather = WEATHER_BY_CITY[city];

  const quickActions = [
    {
      title: 'Rent equipment',
      mobileLabel: 'Rent',
      target: 'rental-services',
      icon: EquipmentIcon,
      type: 'icon',
    },
    {
      title: 'Find labor',
      mobileLabel: 'Labor',
      target: 'labor-services',
      icon: UsersIcon,
      type: 'icon',
    },
    {
      title: 'Buy / Sell',
      mobileLabel: 'Buy / Sell',
      target: 'marketplace',
      icon: DiamondIcon,
      type: 'icon',
    },
    {
      title: 'Govt. schemes',
      mobileLabel: 'Schemes',
      target: 'govt-schemes',
      icon: SchemesGridIcon,
      type: 'section',
    },
  ];

  const upcomingBookings = bookings.filter((b) => b.tab === 'Upcoming').slice(0, 2);
  const recentActivity = [
    { service: 'Equipment rental', date: '18 Sep 2026', status: 'Confirmed', amount: '₹7,500' },
    { service: 'Labor requirement', date: '17 Sep 2026', status: 'Pending', amount: '₹1,200' },
    { service: 'Transport request', date: '15 Sep 2026', status: 'Completed', amount: '₹850' },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-farm-text leading-tight">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1 text-sm text-farm-muted hidden sm:block">
          Here&apos;s what&apos;s happening on your farm today.
        </p>
        <p className="mt-1 text-sm text-farm-muted sm:hidden">
          Your farm at a glance
        </p>
      </div>

      {/* Quick Actions — Desktop 4-col row */}
      <div className="hidden sm:grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {quickActions.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={() => navigate(item.target)}
              className="fe-card p-5 flex items-center gap-4 text-left hover:border-farm-green/40 hover:bg-[#FCFDFB] transition-colors group"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-farm-sageSoft text-farm-green">
                <Icon className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-bold text-farm-text leading-snug">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs text-farm-muted flex items-center gap-1 group-hover:text-farm-green transition-colors">
                  Explore service
                  <ArrowRightIcon className="w-3 h-3" />
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Actions — Mobile 2x2 grid (matches PDF page 16) */}
      <div className="grid grid-cols-2 gap-3 sm:hidden">
        {quickActions.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.mobileLabel}
              type="button"
              onClick={() => navigate(item.target)}
              className="fe-card py-5 px-3 flex flex-col items-center justify-center gap-2 text-center hover:border-farm-green/40 transition-colors"
            >
              {item.type === 'section' ? (
                <span className="text-lg font-bold text-farm-greenDark leading-none">§</span>
              ) : (
                <Icon className="w-5 h-5 text-farm-greenDark" />
              )}
              <span className="text-sm font-bold text-farm-text">{item.mobileLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Weather + Upcoming bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Today's weather */}
        <section className="fe-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-5">
            <h2 className="text-[15px] sm:text-[17px] font-bold text-farm-text">
              Today&apos;s weather
            </h2>
            <button
              type="button"
              onClick={() => navigate('weather')}
              className="text-xs font-semibold text-farm-green hover:underline"
            >
              Forecast
            </button>
          </div>

          {/* Mobile compact weather line (matches PDF page 16) */}
          <div className="sm:hidden text-[15px] font-bold text-farm-text">
            {weather.temp}°C • {weather.condition}
          </div>

          {/* Desktop weather detail layout (matches PDF page 1) */}
          <div className="hidden sm:grid sm:grid-cols-2 gap-6 items-center">
            <div>
              <p className="text-[40px] font-bold text-farm-green leading-none tracking-[-0.03em]">
                {weather.temp}°C
              </p>
              <p className="mt-1.5 text-sm text-farm-muted">{weather.condition}</p>
              <span className="mt-4 inline-flex items-center px-3.5 py-1 rounded-full bg-farm-sageSoft text-farm-greenDark text-xs font-semibold">
                {city}
              </span>
            </div>

            <div className="space-y-4 sm:border-l sm:border-farm-cardBorder sm:pl-6">
              <div>
                <p className="text-xs text-farm-muted">Humidity</p>
                <p className="text-lg font-bold text-farm-text mt-0.5">{weather.humidity}</p>
              </div>
              <div>
                <p className="text-xs text-farm-muted">Rainfall</p>
                <p className="text-lg font-bold text-farm-text mt-0.5">{weather.rainfall}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Upcoming bookings */}
        <section className="fe-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[17px] font-bold text-farm-text">Upcoming bookings</h2>
            <button
              type="button"
              onClick={() => navigate('bookings')}
              className="text-xs font-semibold text-farm-green hover:underline"
            >
              View all
            </button>
          </div>

          <div className="divide-y divide-farm-cardBorder">
            {upcomingBookings.length === 0 ? (
              <p className="py-6 text-sm text-farm-muted text-center">
                No upcoming bookings yet.
              </p>
            ) : (
              upcomingBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="py-3.5 first:pt-1 last:pb-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-farm-sageSoft">
                      <span className="h-1.5 w-1.5 rounded-full bg-farm-green" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-farm-text truncate">
                        {booking.service}
                      </p>
                      <p className="text-xs text-farm-muted mt-0.5">{booking.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-sm font-bold text-farm-text whitespace-nowrap">
                      ₹{Number(booking.amount).toLocaleString('en-IN')}
                    </span>
                    <StatusBadge status={booking.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Recent activity */}
      <section className="fe-card p-5 sm:p-6">
        <h2 className="text-[17px] font-bold text-farm-text mb-4">Recent activity</h2>

        {/* Desktop table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-farm-cardBorder text-xs font-medium text-farm-muted">
                <th className="pb-3 pr-4">Service</th>
                <th className="pb-3 pr-4">Request date</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-farm-cardBorder text-sm">
              {recentActivity.map((row) => (
                <tr key={row.service} className="hover:bg-farm-sageBg/35 transition-colors">
                  <td className="py-3.5 pr-4 font-bold text-farm-text">{row.service}</td>
                  <td className="py-3.5 pr-4 text-farm-muted">{row.date}</td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="py-3.5 text-right font-bold text-farm-text whitespace-nowrap">
                    {row.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked list */}
        <div className="sm:hidden divide-y divide-farm-cardBorder">
          {recentActivity.map((row) => (
            <div key={row.service} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-farm-text">{row.service}</p>
                <p className="text-xs text-farm-muted mt-0.5">{row.date} • {row.amount}</p>
              </div>
              <StatusBadge status={row.status} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
