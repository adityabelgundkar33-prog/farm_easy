import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';

const MODES = ['Rent', 'Buy', 'Sell'];
const CATEGORIES = [
  'All equipment',
  'Tractors',
  'Harvesters',
  'Sprayers',
  'Cultivators',
  'Irrigation',
];

export default function RentalServicesPage() {
  const { equipment, navigate, addEquipmentListing, activeUser, showToast } = useApp();
  const [mode, setMode] = useState('Rent');
  const [category, setCategory] = useState('All equipment');
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [listModalOpen, setListModalOpen] = useState(false);

  const [newListing, setNewListing] = useState({
    name: '',
    category: 'Tractors',
    mode: 'Rent',
    price: '',
    unit: 'day',
    location: activeUser?.location || 'Margao, Goa',
    fuel: 'Diesel',
    description: '',
  });
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const q = (appliedQuery || query).trim().toLowerCase();
    return equipment.filter((item) => {
      const modeMatch =
        mode === 'Rent'
          ? item.mode === 'Rent'
          : mode === 'Buy'
            ? item.mode === 'Buy' || item.category === 'Irrigation' || item.category === 'Cultivators'
            : true;
      const catMatch = category === 'All equipment' || item.category === category;
      const textMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      return modeMatch && catMatch && textMatch;
    });
  }, [equipment, mode, category, query, appliedQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedQuery(query);
  };

  const handleCreateListing = (e) => {
    e.preventDefault();
    if (!newListing.name.trim() || !newListing.price || Number(newListing.price) <= 0) {
      setFormError('Please enter equipment name and a valid price.');
      return;
    }
    addEquipmentListing({
      name: newListing.name.trim(),
      category: newListing.category,
      mode: newListing.mode,
      price: Number(newListing.price),
      unit: newListing.unit,
      location: newListing.location.trim() || 'Margao, Goa',
      fuel: newListing.fuel || 'Diesel',
      description:
        newListing.description.trim() || 'Well-maintained agricultural equipment available for local farmers.',
    });
    setFormError('');
    setNewListing({
      name: '',
      category: 'Tractors',
      mode: 'Rent',
      price: '',
      unit: 'day',
      location: activeUser?.location || 'Margao, Goa',
      fuel: 'Diesel',
      description: '',
    });
    setListModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Rental Services"
        subtitle="Find equipment available near your farm."
      />

      {/* Mode toggle pills (Rent / Buy / Sell) */}
      <div className="hidden sm:flex items-center gap-2">
        {MODES.map((m) => {
          const active = mode === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                if (m === 'Sell') {
                  showToast('Showing community listings — use "+ List equipment" to post yours.');
                }
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                active
                  ? 'bg-farm-green text-white'
                  : 'bg-white border border-farm-cardBorder text-farm-body hover:bg-farm-sageBg'
              }`}
            >
              {m}
            </button>
          );
        })}
      </div>

      {/* Search bar */}
      <form onSubmit={handleSearch} className="space-y-2">
        <label htmlFor="equip-search" className="block text-xs font-semibold text-farm-text">
          Search equipment
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
          <input
            id="equip-search"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!e.target.value) setAppliedQuery('');
            }}
            placeholder="Search tractor, harvester, sprayer..."
            className="fe-input sm:max-w-[460px]"
          />
          <div className="hidden sm:flex items-center gap-2.5">
            <button type="submit" className="fe-btn-primary py-2.5 px-6">
              Search
            </button>
            <button
              type="button"
              onClick={() => setListModalOpen(true)}
              className="fe-btn-outline py-2.5 px-4 text-farm-text border-farm-inputBorder"
            >
              + List equipment
            </button>
          </div>
        </div>
      </form>

      {/* Category pills */}
      <div className="hidden sm:flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                active
                  ? 'bg-farm-sageActive text-farm-greenDark'
                  : 'bg-white border border-farm-cardBorder text-farm-body hover:bg-farm-sageBg'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Desktop 3-col cards (matches PDF page 2) */}
      {filtered.length === 0 ? (
        <div className="fe-card p-10 text-center">
          <p className="text-sm font-semibold text-farm-text">No matching equipment found</p>
          <p className="text-xs text-farm-muted mt-1">
            Try clearing your search or selecting &ldquo;All equipment&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setAppliedQuery('');
              setCategory('All equipment');
              setMode('Rent');
            }}
            className="fe-btn-outline mt-4"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div className="hidden sm:grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="fe-card p-4 flex flex-col hover:border-farm-green/35 transition-colors"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-farm-sageBg mb-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <h2 className="text-[17px] font-bold text-farm-text">{item.name}</h2>
                <p className="mt-1 text-[15px] font-bold text-farm-green">
                  ₹{Number(item.price).toLocaleString('en-IN')} / {item.unit}
                </p>
                <p className="mt-2 text-xs text-farm-muted">
                  {item.available ? 'Available' : 'Booked'} • {item.location}
                </p>
                <p className="mt-1.5 text-xs text-farm-muted">
                  {item.verified ? 'Owner verified' : 'Standard listing'}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('equipment-details', { equipmentId: item.id })}
                  className="fe-btn-primary w-full mt-4"
                >
                  View details
                </button>
              </article>
            ))}
          </div>

          {/* Mobile compact list (matches PDF page 16) */}
          <div className="flex flex-col gap-3 sm:hidden">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="fe-card p-3 flex items-center gap-3.5"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-20 w-20 rounded-lg object-cover shrink-0 bg-farm-sageBg"
                />
                <div className="min-w-0 flex-1">
                  <h2 className="text-[15px] font-bold text-farm-text truncate">
                    {item.name}
                  </h2>
                  <p className="text-xs font-bold text-farm-green mt-0.5">
                    ₹{Number(item.price).toLocaleString('en-IN')} / {item.unit}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('equipment-details', { equipmentId: item.id })}
                    className="mt-2 inline-flex items-center px-4 py-1 rounded-full bg-farm-sageActive text-farm-greenDark text-xs font-semibold"
                  >
                    View
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* List Equipment Modal */}
      <Modal
        isOpen={listModalOpen}
        onClose={() => setListModalOpen(false)}
        title="List your equipment"
        subtitle="Demo listing — saved locally in your browser."
      >
        <form onSubmit={handleCreateListing} className="space-y-4">
          {formError && (
            <p className="text-xs font-medium text-[#8E3535] bg-[#FDF3F3] border border-[#E7C2C2] rounded-lg px-3 py-2">
              {formError}
            </p>
          )}
          <div>
            <label className="block text-xs font-semibold text-farm-text mb-1">
              Equipment name
            </label>
            <input
              type="text"
              className="fe-input"
              placeholder="e.g. Power Tiller"
              value={newListing.name}
              onChange={(e) => setNewListing({ ...newListing, name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Category</label>
              <select
                className="fe-input"
                value={newListing.category}
                onChange={(e) => setNewListing({ ...newListing, category: e.target.value })}
              >
                {CATEGORIES.slice(1).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Listing type</label>
              <select
                className="fe-input"
                value={newListing.mode}
                onChange={(e) => setNewListing({ ...newListing, mode: e.target.value })}
              >
                <option value="Rent">Rent</option>
                <option value="Buy">For Sale</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Price (₹)</label>
              <input
                type="number"
                className="fe-input"
                placeholder="1500"
                min="1"
                value={newListing.price}
                onChange={(e) => setNewListing({ ...newListing, price: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Unit</label>
              <select
                className="fe-input"
                value={newListing.unit}
                onChange={(e) => setNewListing({ ...newListing, unit: e.target.value })}
              >
                <option value="day">day</option>
                <option value="hour">hour</option>
                <option value="roll">roll</option>
                <option value="unit">unit</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-farm-text mb-1">Location</label>
            <input
              type="text"
              className="fe-input"
              value={newListing.location}
              onChange={(e) => setNewListing({ ...newListing, location: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-farm-text mb-1">Description</label>
            <textarea
              rows="2"
              className="fe-input resize-none"
              placeholder="Briefly describe condition and usage..."
              value={newListing.description}
              onChange={(e) => setNewListing({ ...newListing, description: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setListModalOpen(false)}
              className="fe-btn-outline"
            >
              Cancel
            </button>
            <button type="submit" className="fe-btn-primary">
              Add listing
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
