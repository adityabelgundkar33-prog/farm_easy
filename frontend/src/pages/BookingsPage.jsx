import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { KebabIcon } from '../components/Icons';

const TABS = ['Upcoming', 'Past', 'Cancelled'];

export default function BookingsPage() {
  const { bookings, addBooking, updateBookingStatus } = useApp();
  const [activeTab, setActiveTab] = useState('Upcoming');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [newModalOpen, setNewModalOpen] = useState(false);

  const [form, setForm] = useState({
    service: '',
    category: 'Equipment',
    date: '',
    amount: '',
  });
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (activeTab === 'Upcoming') return b.tab === 'Upcoming';
      if (activeTab === 'Past') return b.tab === 'Past' || b.status === 'Completed';
      return b.tab === 'Cancelled' || b.status === 'Cancelled';
    });
  }, [bookings, activeTab]);

  const displayList = filtered;

  const handleAddBooking = (e) => {
    e.preventDefault();
    if (!form.service.trim() || !form.date.trim() || !form.amount || Number(form.amount) <= 0) {
      setFormError('Please enter service name, date, and valid amount.');
      return;
    }
    addBooking({
      service: form.service.trim(),
      category: form.category,
      date: form.date.trim(),
      amount: Number(form.amount),
      status: 'Pending',
      tab: 'Upcoming',
    });
    setForm({ service: '', category: 'Equipment', date: '', amount: '' });
    setFormError('');
    setNewModalOpen(false);
    setActiveTab('Upcoming');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Bookings & Schedule"
        subtitle="Manage equipment, labor and transport bookings."
      />

      {/* Tabs + New booking */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-farm-green text-white'
                    : 'bg-white border border-farm-cardBorder text-farm-body hover:bg-farm-sageBg'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setNewModalOpen(true)}
          className="fe-btn-primary py-2 px-5 text-xs sm:text-sm"
        >
          + New booking
        </button>
      </div>

      {/* Desktop table card (matches PDF page 7) */}
      <div className="hidden sm:block fe-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-farm-tableHead text-xs font-semibold text-farm-muted">
                <th className="py-3.5 pl-6 pr-4">Service</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 pl-4 pr-6 text-right w-14"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-farm-cardBorder text-sm">
              {displayList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-farm-muted">
                    No {activeTab.toLowerCase()} bookings found.
                  </td>
                </tr>
              ) : (
                displayList.map((row) => (
                  <tr key={row.id} className="hover:bg-farm-sageBg/30 transition-colors">
                    <td className="py-4 pl-6 pr-4 font-bold text-farm-text">{row.service}</td>
                    <td className="py-4 px-4 text-farm-muted whitespace-nowrap">{row.date}</td>
                    <td className="py-4 px-4 font-bold text-farm-text whitespace-nowrap">
                      ₹{Number(row.amount).toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-4 pl-4 pr-6 text-right relative">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId((prev) => (prev === row.id ? null : row.id))
                        }
                        className="p-1.5 rounded-lg text-farm-muted hover:bg-farm-sageBg hover:text-farm-text"
                        aria-label={`Actions for ${row.service}`}
                      >
                        <KebabIcon className="w-4 h-4" />
                      </button>

                      {openMenuId === row.id && (
                        <div className="absolute right-6 top-12 w-40 bg-white border border-farm-cardBorder rounded-xl shadow-lg py-1 z-30 text-left">
                          <button
                            type="button"
                            onClick={() => {
                              updateBookingStatus(row.id, 'Confirmed', 'Upcoming');
                              setOpenMenuId(null);
                            }}
                            className="w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-farm-sageBg"
                          >
                            Mark Confirmed
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateBookingStatus(row.id, 'Completed', 'Past');
                              setOpenMenuId(null);
                            }}
                            className="w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-farm-sageBg"
                          >
                            Mark Completed
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateBookingStatus(row.id, 'Cancelled', 'Cancelled');
                              setOpenMenuId(null);
                            }}
                            className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#8E3535] hover:bg-[#FDF3F3]"
                          >
                            Cancel booking
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile stacked booking cards (matches PDF page 16) */}
      <div className="flex flex-col gap-3 sm:hidden">
        {displayList.length === 0 ? (
          <div className="fe-card p-8 text-center text-sm text-farm-muted">
            No {activeTab.toLowerCase()} bookings found.
          </div>
        ) : (
          displayList.map((row) => (
            <article key={row.id} className="fe-card p-4 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-[15px] font-bold text-farm-text">{row.service}</h2>
                <span className="text-xs font-bold text-farm-text">
                  ₹{Number(row.amount).toLocaleString('en-IN')}
                </span>
              </div>
              <p className="text-xs text-farm-muted">{row.date}</p>
              <div className="pt-1">
                <StatusBadge status={row.status} />
              </div>
            </article>
          ))
        )}
      </div>

      {/* New booking modal */}
      <Modal
        isOpen={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        title="Create new booking"
        subtitle="Demo booking — stored locally in your browser."
      >
        <form onSubmit={handleAddBooking} className="space-y-4">
          {formError && (
            <p className="text-xs font-medium text-[#8E3535] bg-[#FDF3F3] border border-[#E7C2C2] rounded-lg px-3 py-2">
              {formError}
            </p>
          )}
          <div>
            <label className="block text-xs font-semibold text-farm-text mb-1">Service name</label>
            <input
              type="text"
              className="fe-input"
              placeholder="e.g. Tractor rental"
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Category</label>
              <select
                className="fe-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Equipment">Equipment</option>
                <option value="Labor">Labor</option>
                <option value="Transport">Transport</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Amount (₹)</label>
              <input
                type="number"
                min="1"
                className="fe-input"
                placeholder="2500"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-farm-text mb-1">Date / Range</label>
            <input
              type="text"
              className="fe-input"
              placeholder="e.g. 12 Oct – 13 Oct"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setNewModalOpen(false)} className="fe-btn-outline">
              Cancel
            </button>
            <button type="submit" className="fe-btn-primary">
              Add demo booking
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
