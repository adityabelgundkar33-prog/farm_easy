import { useState } from 'react';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';

const TRANSPORT_TYPES = [
  'Tractor transport',
  'Mini truck',
  'Pickup van',
  'Produce delivery',
  'Equipment pickup',
];

export default function TransportationPage() {
  const { transportRequests, addTransportRequest } = useApp();
  const [tab, setTab] = useState('New request');
  const [form, setForm] = useState({
    transportType: '',
    pickup: '',
    delivery: '',
    date: '',
    loadType: '',
  });
  const [formError, setFormError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.transportType || !form.pickup.trim() || !form.delivery.trim()) {
      setFormError('Please select transport type and enter pickup and delivery locations.');
      return;
    }
    addTransportRequest({
      transportType: form.transportType,
      pickup: form.pickup.trim(),
      delivery: form.delivery.trim(),
      date: form.date.trim() || 'Pending schedule',
      loadType: form.loadType.trim() || 'Equipment',
    });
    setForm({ transportType: '', pickup: '', delivery: '', date: '', loadType: '' });
    setFormError('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Transportation"
        subtitle="Book transport for equipment, produce and farm materials."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Book transport card (matches PDF page 8) */}
        <section className="lg:col-span-6 fe-card p-6">
          <h2 className="text-[18px] font-bold text-farm-text mb-4">Book transport</h2>

          <div className="flex items-center gap-4 mb-5">
            <button
              type="button"
              onClick={() => setTab('New request')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                tab === 'New request'
                  ? 'bg-farm-green text-white'
                  : 'text-farm-muted hover:text-farm-text'
              }`}
            >
              New request
            </button>
            <button
              type="button"
              onClick={() => setTab('My requests')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                tab === 'My requests'
                  ? 'bg-farm-green text-white'
                  : 'text-farm-muted hover:text-farm-text'
              }`}
            >
              My requests ({transportRequests.length})
            </button>
          </div>

          {tab === 'New request' ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <p className="text-xs font-medium text-[#8E3535] bg-[#FDF3F3] border border-[#E7C2C2] rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div>
                <label htmlFor="transport-type" className="block text-xs font-semibold text-farm-muted mb-1.5">
                  Transport type
                </label>
                <select
                  id="transport-type"
                  className="fe-input"
                  value={form.transportType}
                  onChange={(e) => setForm({ ...form, transportType: e.target.value })}
                >
                  <option value="">Select transport type</option>
                  {TRANSPORT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pickup" className="block text-xs font-semibold text-farm-muted mb-1.5">
                  Pickup location
                </label>
                <input
                  id="pickup"
                  type="text"
                  className="fe-input"
                  placeholder="Enter pickup village or address"
                  value={form.pickup}
                  onChange={(e) => setForm({ ...form, pickup: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="delivery" className="block text-xs font-semibold text-farm-muted mb-1.5">
                  Delivery location
                </label>
                <input
                  id="delivery"
                  type="text"
                  className="fe-input"
                  placeholder="Enter delivery address"
                  value={form.delivery}
                  onChange={(e) => setForm({ ...form, delivery: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="req-date" className="block text-xs font-semibold text-farm-muted mb-1.5">
                    Required date
                  </label>
                  <input
                    id="req-date"
                    type="text"
                    className="fe-input"
                    placeholder="DD / MM / YYYY"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="load-type" className="block text-xs font-semibold text-farm-muted mb-1.5">
                    Load type
                  </label>
                  <input
                    id="load-type"
                    type="text"
                    className="fe-input"
                    placeholder="Equipment / Produce"
                    value={form.loadType}
                    onChange={(e) => setForm({ ...form, loadType: e.target.value })}
                  />
                </div>
              </div>

              <button type="submit" className="fe-btn-primary w-full py-2.5 mt-2">
                Request transport
              </button>
            </form>
          ) : (
            <div className="divide-y divide-farm-cardBorder">
              {transportRequests.map((req) => (
                <div key={req.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-farm-text">{req.title}</p>
                    <p className="text-xs text-farm-muted mt-0.5">
                      {req.route} • {req.loadType}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right: Recent requests (clean non-overlapping layout!) */}
        <section className="lg:col-span-6 fe-card p-6 space-y-6">
          <div>
            <h2 className="text-[18px] font-bold text-farm-text mb-4">Recent requests</h2>
            <div className="divide-y divide-farm-cardBorder">
              {transportRequests.slice(0, 4).map((req) => (
                <div
                  key={req.id}
                  className="py-3.5 first:pt-1 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-farm-sageSoft">
                      <span className="h-1.5 w-1.5 rounded-full bg-farm-green" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-farm-text truncate">{req.title}</p>
                      <p className="text-xs text-farm-muted mt-0.5">{req.route}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-bold text-farm-text whitespace-nowrap">
                      ₹{Number(req.amount).toLocaleString('en-IN')}
                    </span>
                    <StatusBadge status={req.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-farm-cardBorder pt-5">
            <h3 className="text-sm font-bold text-farm-text mb-1.5">Request information</h3>
            <p className="text-xs sm:text-sm text-farm-muted leading-relaxed">
              Your transport provider will confirm availability and estimated charges.
              (Frontend demo mode — requests are saved only in your browser.)
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
