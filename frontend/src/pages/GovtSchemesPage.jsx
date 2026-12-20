import { useState, useMemo } from 'react';
import { GOVT_SCHEMES } from '../data/sampleData';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';

const CATEGORIES = [
  'All categories',
  'Income support',
  'Agricultural credit',
  'Insurance',
  'Soil management',
  'Irrigation',
];

export default function GovtSchemesPage() {
  const { showToast } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedScheme, setSelectedScheme] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GOVT_SCHEMES.filter((s) => {
      const catMatch = category === 'All categories' || s.category === category;
      const qMatch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.benefit.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [query, category]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Government Schemes"
        subtitle="Explore agricultural schemes and check your eligibility."
      />

      {/* Search + Filters */}
      <div className="space-y-2">
        <label htmlFor="scheme-search" className="block text-xs font-semibold text-farm-text">
          Search schemes
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
          <input
            id="scheme-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by scheme name or benefit"
            className="fe-input sm:max-w-[460px]"
          />
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setShowFilters((p) => !p)}
              className="fe-btn-outline py-2.5 px-5 text-farm-text"
            >
              Filters
            </button>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter scheme category"
              className="px-4 py-2.5 rounded-full bg-farm-sageSoft text-farm-greenDark text-xs font-semibold border border-transparent focus:border-farm-green cursor-pointer"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-2 pt-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                  category === c
                    ? 'bg-farm-green text-white'
                    : 'bg-white border border-farm-cardBorder text-farm-body hover:bg-farm-sageBg'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Table Card (matches PDF page 10) */}
      <div className="fe-card overflow-hidden">
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-farm-tableHead text-xs font-semibold text-farm-muted">
                <th className="py-3.5 pl-6 pr-4">Scheme</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Benefit</th>
                <th className="py-3.5 pl-4 pr-6">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-farm-cardBorder text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-farm-muted">
                    No schemes match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((scheme) => (
                  <tr key={scheme.id} className="hover:bg-farm-sageBg/30 transition-colors">
                    <td className="py-4 pl-6 pr-4">
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-farm-sageSoft text-farm-greenDark font-bold text-sm">
                          §
                        </span>
                        <span className="font-bold text-farm-text">{scheme.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-farm-muted">{scheme.category}</td>
                    <td className="py-4 px-4 text-farm-muted">{scheme.benefit}</td>
                    <td className="py-4 pl-4 pr-6">
                      <button
                        type="button"
                        onClick={() => setSelectedScheme(scheme)}
                        className="text-xs font-semibold text-farm-green hover:underline whitespace-nowrap"
                      >
                        View →
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked scheme rows */}
        <div className="sm:hidden divide-y divide-farm-cardBorder">
          {filtered.map((scheme) => (
            <div key={scheme.id} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-farm-sageSoft text-farm-greenDark font-bold text-sm">
                  §
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-farm-text truncate">{scheme.name}</p>
                  <p className="text-xs text-farm-muted">{scheme.category}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedScheme(scheme)}
                className="text-xs font-semibold text-farm-green shrink-0"
              >
                View →
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Scheme detail modal */}
      <Modal
        isOpen={Boolean(selectedScheme)}
        onClose={() => setSelectedScheme(null)}
        title={selectedScheme?.name || ''}
        subtitle={selectedScheme?.category || ''}
      >
        {selectedScheme && (
          <div className="space-y-4 text-sm">
            <div>
              <h3 className="text-xs font-semibold text-farm-muted uppercase tracking-wide mb-1">
                Overview
              </h3>
              <p className="text-farm-body leading-relaxed">{selectedScheme.details}</p>
            </div>
            <div className="rounded-lg bg-farm-sageBg p-3.5 space-y-2">
              <p className="text-xs">
                <strong className="text-farm-text">Eligibility:</strong>{' '}
                <span className="text-farm-muted">{selectedScheme.eligibility}</span>
              </p>
              <p className="text-xs">
                <strong className="text-farm-text">Common documents:</strong>{' '}
                <span className="text-farm-muted">{selectedScheme.documents}</span>
              </p>
            </div>
            <p className="text-[11px] text-farm-muted">
              Note: This is informational sample content. No real government application is submitted from this frontend demo.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSelectedScheme(null)}
                className="fe-btn-outline"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast(`Saved "${selectedScheme.name}" to your reading list (Demo).`);
                  setSelectedScheme(null);
                }}
                className="fe-btn-primary"
              >
                Save scheme (Demo)
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
