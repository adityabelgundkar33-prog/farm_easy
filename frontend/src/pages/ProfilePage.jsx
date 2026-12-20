import { useState, useEffect } from 'react';
import { getInitials, useApp } from '../context/AppContext';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';

export default function ProfilePage() {
  const { activeUser, updateProfile } = useApp();
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({
    name: activeUser?.name || '',
    mobile: activeUser?.mobile || '',
    email: activeUser?.email || '',
    location: activeUser?.location || '',
    farmSize: activeUser?.farmSize || '',
    primaryCrop: activeUser?.primaryCrop || '',
  });

  useEffect(() => {
    setForm({
      name: activeUser?.name || '',
      mobile: activeUser?.mobile || '',
      email: activeUser?.email || '',
      location: activeUser?.location || '',
      farmSize: activeUser?.farmSize || '',
      primaryCrop: activeUser?.primaryCrop || '',
    });
  }, [activeUser, editOpen]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    updateProfile({
      name: form.name.trim(),
      mobile: form.mobile.trim(),
      email: form.email.trim(),
      location: form.location.trim(),
      farmSize: form.farmSize.trim(),
      primaryCrop: form.primaryCrop.trim(),
    });
    setEditOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Profile"
        subtitle="Manage your personal and farm details."
      />

      {/* Profile Header Card (matches PDF page 12) */}
      <section className="fe-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-farm-sageSoft text-farm-greenDark text-2xl font-bold">
            {getInitials(activeUser?.name)}
          </span>
          <div>
            <h2 className="text-[22px] font-bold text-farm-text">{activeUser?.name}</h2>
            <p className="mt-1 text-sm text-farm-muted">
              {activeUser?.role || 'Farmer'} account • Member since {activeUser?.memberSince || '2026'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setEditOpen(true)}
          className="fe-btn-outline px-6 py-2.5 text-farm-greenDark w-fit"
        >
          Edit profile
        </button>
      </section>

      {/* Two-column details grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="fe-card p-6 sm:p-7 space-y-5">
          <h3 className="text-[17px] font-bold text-farm-text">Personal information</h3>

          <div className="space-y-5">
            <div>
              <p className="text-xs text-farm-muted">Mobile number</p>
              <p className="mt-1 text-[15px] font-bold text-farm-text">
                {activeUser?.mobile || 'Not provided'}
              </p>
            </div>
            <div>
              <p className="text-xs text-farm-muted">Email address</p>
              <p className="mt-1 text-[15px] font-bold text-farm-text break-all">
                {activeUser?.email || 'Not provided'}
              </p>
            </div>
            <div>
              <p className="text-xs text-farm-muted">Location</p>
              <p className="mt-1 text-[15px] font-bold text-farm-text">
                {activeUser?.location || 'Not provided'}
              </p>
            </div>
          </div>
        </section>

        <section className="fe-card p-6 sm:p-7 space-y-5">
          <h3 className="text-[17px] font-bold text-farm-text">Farm details</h3>

          <div className="space-y-5">
            <div>
              <p className="text-xs text-farm-muted">Farm size</p>
              <p className="mt-1 text-[15px] font-bold text-farm-text">
                {activeUser?.farmSize || '3.5 acres'}
              </p>
            </div>
            <div>
              <p className="text-xs text-farm-muted">Primary crop</p>
              <p className="mt-1 text-[15px] font-bold text-farm-text">
                {activeUser?.primaryCrop || 'Paddy'}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit profile"
        subtitle="Changes are saved locally in demo mode."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-farm-text mb-1">Full name</label>
            <input
              type="text"
              className="fe-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Mobile number</label>
              <input
                type="text"
                className="fe-input"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Email address</label>
              <input
                type="email"
                className="fe-input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-farm-text mb-1">Location</label>
            <input
              type="text"
              className="fe-input"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Farm size</label>
              <input
                type="text"
                className="fe-input"
                value={form.farmSize}
                onChange={(e) => setForm({ ...form, farmSize: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Primary crop</label>
              <input
                type="text"
                className="fe-input"
                value={form.primaryCrop}
                onChange={(e) => setForm({ ...form, primaryCrop: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditOpen(false)} className="fe-btn-outline">
              Cancel
            </button>
            <button type="submit" className="fe-btn-primary">
              Save changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
