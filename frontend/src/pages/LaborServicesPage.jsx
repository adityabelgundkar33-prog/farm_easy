import { useState, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';

const WORK_TYPES = ['Field work', 'Harvesting', 'Weeding', 'Irrigation', 'Sowing', 'Loading'];

export default function LaborServicesPage() {
  const { laborers, addLaborPost, laborPosts, showToast } = useApp();
  const [activeTab, setActiveTab] = useState('Find labor');
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState('All');
  const [showAll, setShowAll] = useState(false);
  const [selectedLaborer, setSelectedLaborer] = useState(null);
  const postFormRef = useRef(null);

  const [workType, setWorkType] = useState('');
  const [workers, setWorkers] = useState('');
  const [location, setLocation] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = laborers.filter((l) => {
      const skillMatch = selectedSkill === 'All' || l.skill === selectedSkill;
      const qMatch =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.skill.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q);
      return skillMatch && qMatch;
    });
    return showAll ? list : list.slice(0, 3);
  }, [laborers, query, selectedSkill, showAll]);

  const handlePostRequirement = (e) => {
    e.preventDefault();
    if (!workType || !workers || Number(workers) <= 0 || !location.trim()) {
      setFormError('Please select work type, worker count, and location.');
      return;
    }
    addLaborPost({
      workType,
      workers: Number(workers),
      location: location.trim(),
    });
    setFormError('');
    setWorkType('');
    setWorkers('');
    setLocation('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Labor Services"
        subtitle="Find skilled agricultural workers or post a work requirement."
      />

      {/* Mode toggle pills */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab('Find labor')}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'Find labor'
              ? 'bg-farm-green text-white'
              : 'bg-white border border-farm-cardBorder text-farm-greenDark hover:bg-farm-sageBg'
          }`}
        >
          Find labor
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('Post requirement');
            postFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'Post requirement'
              ? 'bg-farm-green text-white'
              : 'bg-white border border-farm-cardBorder text-farm-greenDark hover:bg-farm-sageBg'
          }`}
        >
          Post requirement
        </button>
      </div>

      {/* Search & Filters */}
      <div className="space-y-2">
        <label htmlFor="labor-search" className="block text-xs font-semibold text-farm-text">
          Search by name, skill or location
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
          <input
            id="labor-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. harvesting, weeding, Margao"
            className="fe-input sm:max-w-[460px]"
          />
          <button
            type="button"
            onClick={() => setShowFilters((p) => !p)}
            className={`fe-btn-outline py-2.5 px-5 w-fit ${
              showFilters ? 'bg-farm-sageActive border-farm-green/30' : 'text-farm-text'
            }`}
          >
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-2 pt-2">
            {['All', 'Field work', 'Harvesting', 'Irrigation', 'Weeding'].map((sk) => (
              <button
                key={sk}
                type="button"
                onClick={() => setSelectedSkill(sk)}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                  selectedSkill === sk
                    ? 'bg-farm-green text-white'
                    : 'bg-white border border-farm-cardBorder text-farm-body hover:bg-farm-sageBg'
                }`}
              >
                {sk}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main 2-column layout (matches PDF page 6) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Available laborers */}
        <section className="lg:col-span-7 fe-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[17px] font-bold text-farm-text">Available laborers</h2>
            <button
              type="button"
              onClick={() => setShowAll((p) => !p)}
              className="text-xs font-semibold text-farm-green hover:underline"
            >
              {showAll ? 'Show less' : 'View all'}
            </button>
          </div>

          <div className="divide-y divide-farm-cardBorder">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-sm text-farm-muted">
                No matching workers found. Try a different skill or keyword.
              </p>
            ) : (
              filtered.map((worker) => (
                <div
                  key={worker.id}
                  className="py-4 first:pt-1 last:pb-1 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-farm-sageSoft text-farm-greenDark text-base font-bold">
                      {worker.initial}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-farm-text">{worker.name}</p>
                      <p className="text-xs text-farm-muted mt-0.5">
                        {worker.skill} • {worker.experience}
                      </p>
                      <p className="text-xs font-bold text-farm-green mt-1.5">
                        ₹{worker.rate} / day
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedLaborer(worker)}
                    className="fe-btn-outline py-2 px-4 text-xs text-farm-text shrink-0"
                  >
                    View profile
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Post a requirement */}
        <section ref={postFormRef} className="lg:col-span-5 fe-card p-5 sm:p-6">
          <h2 className="text-[17px] font-bold text-farm-text mb-4">Post a requirement</h2>

          <form onSubmit={handlePostRequirement} className="space-y-4">
            {formError && (
              <p className="text-xs font-medium text-[#8E3535] bg-[#FDF3F3] border border-[#E7C2C2] rounded-lg px-3 py-2">
                {formError}
              </p>
            )}
            <div>
              <label htmlFor="work-type" className="block text-xs font-semibold text-farm-muted mb-1.5">
                Type of work
              </label>
              <select
                id="work-type"
                value={workType}
                onChange={(e) => setWorkType(e.target.value)}
                className="fe-input"
              >
                <option value="">Select work type</option>
                {WORK_TYPES.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="workers-req" className="block text-xs font-semibold text-farm-muted mb-1.5">
                Workers required
              </label>
              <input
                id="workers-req"
                type="number"
                min="1"
                value={workers}
                onChange={(e) => setWorkers(e.target.value)}
                placeholder="Enter number"
                className="fe-input"
              />
            </div>

            <div>
              <label htmlFor="work-loc" className="block text-xs font-semibold text-farm-muted mb-1.5">
                Work location
              </label>
              <input
                id="work-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Village / area"
                className="fe-input"
              />
            </div>

            <button type="submit" className="fe-btn-primary w-full py-2.5 mt-1">
              Continue
            </button>
          </form>

          {laborPosts.length > 0 && (
            <div className="mt-5 pt-4 border-t border-farm-cardBorder space-y-2">
              <p className="text-xs font-semibold text-farm-text">Your recent demo posts</p>
              {laborPosts.slice(0, 2).map((p) => (
                <div key={p.id} className="text-xs text-farm-muted flex justify-between">
                  <span>{p.workType} ({p.workers} workers)</span>
                  <span>{p.location}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Laborer Profile Modal */}
      <Modal
        isOpen={Boolean(selectedLaborer)}
        onClose={() => setSelectedLaborer(null)}
        title={selectedLaborer?.name || ''}
        subtitle={selectedLaborer ? `${selectedLaborer.skill} • ${selectedLaborer.location}` : ''}
      >
        {selectedLaborer && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-farm-sageSoft text-farm-greenDark text-xl font-bold">
                {selectedLaborer.initial}
              </span>
              <div>
                <p className="font-bold text-farm-green text-lg">₹{selectedLaborer.rate} / day</p>
                <p className="text-xs text-farm-muted">{selectedLaborer.availability}</p>
              </div>
            </div>
            <p className="text-farm-muted leading-relaxed">{selectedLaborer.bio}</p>
            <div className="rounded-lg bg-farm-sageBg px-4 py-3 flex justify-between text-xs">
              <span className="text-farm-muted">Demo phone</span>
              <span className="font-semibold text-farm-text">{selectedLaborer.phone}</span>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedLaborer(null)}
                className="fe-btn-outline"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast(`Demo request noted for ${selectedLaborer.name}.`);
                  setSelectedLaborer(null);
                }}
                className="fe-btn-primary"
              >
                Request worker (Demo)
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
