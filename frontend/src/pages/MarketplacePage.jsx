import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';

const CATEGORIES = ['All', 'Tools', 'Seeds', 'Fertilizers', 'Equipment', 'Supplies'];

export default function MarketplacePage() {
  const { marketplace, addMarketplaceProduct, showToast } = useApp();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [addOpen, setAddOpen] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Seeds',
    price: '',
    unit: '25 kg',
    description: '',
  });
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const q = (appliedQuery || query).trim().toLowerCase();
    return marketplace.filter((item) => {
      const catMatch = category === 'All' || item.category === category;
      const qMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [marketplace, category, query, appliedQuery]);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newProduct.name.trim() || !newProduct.price || Number(newProduct.price) <= 0) {
      setFormError('Please provide a product name and valid price.');
      return;
    }
    addMarketplaceProduct({
      name: newProduct.name.trim(),
      category: newProduct.category,
      price: Number(newProduct.price),
      unit: newProduct.unit.trim() || 'unit',
      description:
        newProduct.description.trim() || 'Quality agricultural input listed in demo mode.',
    });
    setFormError('');
    setNewProduct({ name: '', category: 'Seeds', price: '', unit: '25 kg', description: '' });
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Marketplace"
        subtitle="Buy and sell farming tools, seeds, fertilizers and supplies."
      />

      {/* Search bar + actions */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setAppliedQuery(query);
        }}
        className="space-y-2"
      >
        <label htmlFor="market-search" className="block text-xs font-semibold text-farm-text">
          Search products
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
          <input
            id="market-search"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!e.target.value) setAppliedQuery('');
            }}
            placeholder="Search seeds, fertilizer, tools..."
            className="fe-input sm:max-w-[500px]"
          />
          <div className="flex items-center gap-2.5">
            <button type="submit" className="fe-btn-primary py-2.5 px-6">
              Search
            </button>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="fe-btn-primary py-2.5 px-5"
            >
              + Add listing
            </button>
          </div>
        </div>
      </form>

      {/* Category pills */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                active
                  ? 'bg-farm-green text-white'
                  : 'bg-white border border-farm-cardBorder text-farm-body hover:bg-farm-sageBg'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Product grid — 4 columns desktop (matches PDF page 4) */}
      {filtered.length === 0 ? (
        <div className="fe-card p-10 text-center">
          <p className="text-sm font-semibold text-farm-text">No products match your filter</p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setQuery('');
              setAppliedQuery('');
            }}
            className="fe-btn-outline mt-4"
          >
            Show all products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="fe-card p-3.5 flex flex-col hover:border-farm-green/35 transition-colors"
            >
              <div className="aspect-square w-full overflow-hidden rounded-lg bg-farm-sageBg mb-3.5">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <h2 className="text-[16px] font-bold text-farm-text">{item.name}</h2>
              <p className="mt-1 text-sm font-bold text-farm-green">
                ₹{Number(item.price).toLocaleString('en-IN')} / {item.unit}
              </p>
              <p className="mt-2.5 text-xs text-farm-muted">
                {item.verified ? 'Seller verified' : 'Seller'}
              </p>
              <p className="mt-1 text-[11px] text-farm-muted">
                {item.inArea ? 'Available in your area' : item.location}
              </p>
              <button
                type="button"
                onClick={() => setSelectedProduct(item)}
                className="fe-btn-outline w-full mt-3.5 py-2 text-farm-text"
              >
                View product
              </button>
            </article>
          ))}
        </div>
      )}

      {/* Product Detail Modal */}
      <Modal
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct?.name || ''}
        subtitle={selectedProduct ? `${selectedProduct.category} • ${selectedProduct.location}` : ''}
      >
        {selectedProduct && (
          <div className="space-y-4">
            <img
              src={selectedProduct.image}
              alt={selectedProduct.name}
              className="w-full h-56 object-cover rounded-lg bg-farm-sageBg"
            />
            <div className="flex items-center justify-between">
              <p className="text-xl font-bold text-farm-green">
                ₹{Number(selectedProduct.price).toLocaleString('en-IN')} / {selectedProduct.unit}
              </p>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-farm-sageSoft text-farm-greenDark">
                Seller verified
              </span>
            </div>
            <p className="text-sm text-farm-muted leading-relaxed">{selectedProduct.description}</p>
            <p className="text-xs text-farm-muted">
              Sold by <strong className="text-farm-text">{selectedProduct.seller}</strong>
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="fe-btn-outline"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast(`Demo inquiry sent for ${selectedProduct.name}. No real order placed.`);
                  setSelectedProduct(null);
                }}
                className="fe-btn-primary"
              >
                Contact seller (Demo)
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Listing Modal */}
      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add marketplace listing"
        subtitle="Demo listing — stored locally in your browser."
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          {formError && (
            <p className="text-xs font-medium text-[#8E3535] bg-[#FDF3F3] border border-[#E7C2C2] rounded-lg px-3 py-2">
              {formError}
            </p>
          )}
          <div>
            <label className="block text-xs font-semibold text-farm-text mb-1">Product name</label>
            <input
              type="text"
              className="fe-input"
              placeholder="e.g. Neem cake fertilizer"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Category</label>
              <select
                className="fe-input"
                value={newProduct.category}
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
              >
                {CATEGORIES.slice(1).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Unit</label>
              <input
                type="text"
                className="fe-input"
                placeholder="25 kg"
                value={newProduct.unit}
                onChange={(e) => setNewProduct({ ...newProduct, unit: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-farm-text mb-1">Price (₹)</label>
            <input
              type="number"
              min="1"
              className="fe-input"
              placeholder="750"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-farm-text mb-1">Description</label>
            <textarea
              rows="2"
              className="fe-input resize-none"
              placeholder="Short description of the product..."
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="fe-btn-outline">
              Cancel
            </button>
            <button type="submit" className="fe-btn-primary">
              Publish demo listing
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
