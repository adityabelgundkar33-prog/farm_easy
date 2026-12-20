import { useState, useRef } from 'react';
import { EXPERT_SERVICES } from '../data/sampleData';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';

export default function ExpertAssistancePage() {
  const { addExpertRequest, expertRequests, activeUser } = useApp();
  const [selectedServiceModal, setSelectedServiceModal] = useState(null);
  const [service, setService] = useState('');
  const [location, setLocation] = useState(activeUser?.location || '');
  const [issue, setIssue] = useState('');
  const [formError, setFormError] = useState('');
  const formRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!service || !location.trim() || !issue.trim()) {
      setFormError('Please select a service, enter your location, and describe your issue.');
      return;
    }
    addExpertRequest({
      service,
      location: location.trim(),
      issue: issue.trim(),
    });
    setFormError('');
    setIssue('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expert Assistance"
        subtitle="Get help from agricultural experts, veterinarians and mechanics."
      />

      {/* Top 3 service cards (matches PDF page 11) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {EXPERT_SERVICES.map((item) => (
          <article key={item.id} className="fe-card p-6 flex flex-col">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-farm-sageSoft text-farm-greenDark text-sm font-bold mb-5">
              {item.initials}
            </span>
            <h2 className="text-[17px] font-bold text-farm-text">{item.title}</h2>
            <p className="mt-1.5 text-sm text-farm-muted">{item.subtitle}</p>
            <button
              type="button"
              onClick={() => setSelectedServiceModal(item)}
              className="fe-btn-outline w-full mt-5 py-2 text-farm-greenDark"
            >
              View service
            </button>
          </article>
        ))}
      </div>

      {/* Request assistance card */}
      <section ref={formRef} className="fe-card p-6">
        <h2 className="text-[18px] font-bold text-farm-text mb-5">Request assistance</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-xs font-medium text-[#8E3535] bg-[#FDF3F3] border border-[#E7C2C2] rounded-lg px-3 py-2">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="exp-service" className="block text-xs font-semibold text-farm-text mb-1.5">
                Select service
              </label>
              <select
                id="exp-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="fe-input"
              >
                <option value="">Agricultural expert / Veterinary / Mechanic</option>
                {EXPERT_SERVICES.map((s) => (
                  <option key={s.id} value={s.title}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="exp-location" className="block text-xs font-semibold text-farm-text mb-1.5">
                Your location
              </label>
              <input
                id="exp-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Village / district"
                className="fe-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="exp-issue" className="block text-xs font-semibold text-farm-text mb-1.5">
              Describe your issue
            </label>
            <input
              id="exp-issue"
              type="text"
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              placeholder="Briefly explain the help you need"
              className="fe-input"
            />
          </div>

          <button type="submit" className="fe-btn-primary px-6 py-2.5">
            Submit request
          </button>
        </form>

        {expertRequests.length > 0 && (
          <div className="mt-6 pt-4 border-t border-farm-cardBorder space-y-2">
            <h3 className="text-xs font-semibold text-farm-text">Recent demo requests</h3>
            {expertRequests.slice(0, 3).map((r) => (
              <div key={r.id} className="text-xs text-farm-muted flex flex-wrap justify-between gap-2">
                <span>
                  <strong className="text-farm-text">{r.service}</strong> — {r.issue}
                </span>
                <span>{r.location} • {r.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Service detail modal */}
      <Modal
        isOpen={Boolean(selectedServiceModal)}
        onClose={() => setSelectedServiceModal(null)}
        title={selectedServiceModal?.title || ''}
        subtitle={selectedServiceModal?.subtitle || ''}
      >
        {selectedServiceModal && (
          <div className="space-y-4 text-sm">
            <p className="text-farm-body leading-relaxed">{selectedServiceModal.description}</p>
            <div className="rounded-lg bg-farm-sageBg p-3.5 space-y-1.5 text-xs">
              <p>
                <strong className="text-farm-text">Lead specialist:</strong>{' '}
                <span className="text-farm-muted">{selectedServiceModal.contact}</span>
              </p>
              <p>
                <strong className="text-farm-text">Hours:</strong>{' '}
                <span className="text-farm-muted">{selectedServiceModal.availability}</span>
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSelectedServiceModal(null)}
                className="fe-btn-outline"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setService(selectedServiceModal.title);
                  setSelectedServiceModal(null);
                  formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className="fe-btn-primary"
              >
                Request this service
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
