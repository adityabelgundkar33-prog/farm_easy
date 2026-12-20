import { useState } from 'react';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function AdminDashboardPage() {
  const { users, equipment, bookings, showToast } = useApp();
  const [manageUsersOpen, setManageUsersOpen] = useState(false);

  const stats = [
    { label: 'Total users', value: '1,248', note: '+8.4% this month' },
    { label: 'Equipment listings', value: String(431 + equipment.length), note: '24 awaiting review' },
    { label: 'Bookings', value: String(175 + bookings.length), note: '36 this week' },
    { label: 'Labor requests', value: '96', note: '12 open' },
  ];

  const recentRows = [
    { id: '#1023', service: 'Tractor rental', user: 'Ramesh N.', status: 'Confirmed' },
    { id: '#1024', service: 'Labor hire', user: 'Suresh G.', status: 'Pending' },
    { id: '#1025', service: 'Transport', user: 'Aditya S.', status: 'Confirmed' },
    { id: '#1026', service: 'Harvester', user: 'Mahesh K.', status: 'Review' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        subtitle="Overview of platform activity and service requests."
      />

      {/* 4 metric cards (matches PDF page 15) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="fe-card p-5">
            <p className="text-xs text-farm-muted">{stat.label}</p>
            <p className="mt-2.5 text-[28px] font-bold text-farm-text leading-none tracking-[-0.02em]">
              {stat.value}
            </p>
            <p className="mt-1.5 text-xs text-farm-muted">{stat.note}</p>
          </div>
        ))}
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Recent bookings */}
        <section className="lg:col-span-8 fe-card p-5 sm:p-6">
          <h2 className="text-[18px] font-bold text-farm-text mb-4">Recent bookings</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-farm-tableHead text-xs font-semibold text-farm-muted">
                  <th className="py-3 pl-4 pr-3 rounded-l-lg">ID</th>
                  <th className="py-3 px-3">Service</th>
                  <th className="py-3 px-3">User</th>
                  <th className="py-3 pl-3 pr-4 rounded-r-lg">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-farm-cardBorder text-sm">
                {recentRows.map((row) => (
                  <tr key={row.id} className="hover:bg-farm-sageBg/30 transition-colors">
                    <td className="py-4 pl-4 pr-3 text-farm-muted whitespace-nowrap">{row.id}</td>
                    <td className="py-4 px-3 font-bold text-farm-text whitespace-nowrap">
                      {row.service}
                    </td>
                    <td className="py-4 px-3 text-farm-muted whitespace-nowrap">{row.user}</td>
                    <td className="py-4 pl-3 pr-4">
                      <StatusBadge status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Platform overview */}
        <section className="lg:col-span-4 fe-card p-6 space-y-6">
          <h2 className="text-[18px] font-bold text-farm-text">Platform overview</h2>

          <div className="space-y-5">
            <div>
              <p className="text-xs text-farm-muted">Active users</p>
              <p className="mt-1 text-xl font-bold text-farm-text">864</p>
            </div>
            <div>
              <p className="text-xs text-farm-muted">Open service requests</p>
              <p className="mt-1 text-xl font-bold text-farm-text">48</p>
            </div>
            <div>
              <p className="text-xs text-farm-muted">Listings awaiting approval</p>
              <p className="mt-1 text-xl font-bold text-farm-text">24</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setManageUsersOpen(true)}
            className="fe-btn-outline w-full py-2.5 text-farm-greenDark"
          >
            Manage users
          </button>
        </section>
      </div>

      {/* Manage Users Modal */}
      <Modal
        isOpen={manageUsersOpen}
        onClose={() => setManageUsersOpen(false)}
        title="Demo user accounts"
        subtitle="Registered accounts currently stored in localStorage."
      >
        <div className="divide-y divide-farm-cardBorder">
          {users.map((u) => (
            <div key={u.id} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-farm-text truncate">{u.name}</p>
                <p className="text-xs text-farm-muted truncate">
                  {u.email} • {u.location}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-farm-sageSoft text-farm-greenDark text-xs font-semibold shrink-0">
                {u.role}
              </span>
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-farm-cardBorder">
          <button
            type="button"
            onClick={() => {
              setManageUsersOpen(false);
              showToast('Demo user list viewed (no real admin actions).');
            }}
            className="fe-btn-primary"
          >
            Done
          </button>
        </div>
      </Modal>
    </div>
  );
}
