import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { PinIcon } from '../components/Icons';
import Modal from '../components/Modal';

export default function EquipmentDetailsPage() {
  const { selectedEquipment, navigate, addBooking, showToast } = useApp();
  const [activeImage, setActiveImage] = useState(selectedEquipment.image);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [startDate, setStartDate] = useState('2026-09-24');
  const [days, setDays] = useState(1);

  useEffect(() => {
    setActiveImage(selectedEquipment.image);
  }, [selectedEquipment]);

  const totalAmount = Number(selectedEquipment.price) * Number(days || 1);

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    addBooking({
      service: `${selectedEquipment.name} rental`,
      category: 'Equipment',
      date: `${startDate} (${days} ${days > 1 ? 'days' : 'day'})`,
      amount: totalAmount,
      status: 'Pending',
    });
    setBookModalOpen(false);
    navigate('bookings');
  };

  return (
    <div className="space-y-5">
      {/* Header + Breadcrumb */}
      <div>
        <h1 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-farm-text leading-tight">
          Equipment details
        </h1>
        <nav className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-farm-muted" aria-label="Breadcrumb">
          <button
            type="button"
            onClick={() => navigate('rental-services')}
            className="hover:text-farm-green transition-colors"
          >
            Rental Services
          </button>
          <span>/</span>
          <span>{selectedEquipment.category}</span>
          <span>/</span>
          <span className="text-farm-body font-medium">{selectedEquipment.name}</span>
        </nav>
      </div>

      {/* Main 2-column layout (matches PDF page 3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left gallery + owner info */}
        <div className="lg:col-span-7 space-y-4">
          <div className="fe-card p-2 sm:p-2.5 overflow-hidden">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-farm-sageBg">
              <img
                src={activeImage}
                alt={selectedEquipment.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3">
            {(selectedEquipment.gallery || [selectedEquipment.image]).slice(0, 4).map((img, idx) => {
              const isSelected = activeImage === img;
              return (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`aspect-[4/3] overflow-hidden rounded-lg border-2 transition-all bg-farm-sageBg ${
                    isSelected
                      ? 'border-farm-green'
                      : 'border-farm-cardBorder hover:border-farm-green/50'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${selectedEquipment.name} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>

          <div className="fe-card px-5 py-4 flex flex-wrap items-center gap-x-6 gap-y-1">
            <span className="text-sm font-bold text-farm-text">Owner information</span>
            <span className="text-sm text-farm-muted">
              {selectedEquipment.owner} • {selectedEquipment.verified ? 'Verified owner' : 'Owner'}
            </span>
          </div>
        </div>

        {/* Right summary & actions card */}
        <aside className="lg:col-span-5 fe-card p-6 space-y-5">
          <div>
            <h2 className="text-[22px] font-bold text-farm-text">{selectedEquipment.name}</h2>
            <p className="mt-2 flex items-baseline gap-1">
              <span className="text-[28px] font-bold text-farm-green leading-none">
                ₹{Number(selectedEquipment.price).toLocaleString('en-IN')}
              </span>
              <span className="text-sm text-farm-muted">/ {selectedEquipment.unit}</span>
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-sm text-farm-muted">
              <PinIcon className="w-4 h-4 text-farm-muted shrink-0" />
              {selectedEquipment.location}
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setBookModalOpen(true)}
              className="fe-btn-primary w-full py-2.5"
            >
              Book now
            </button>
            <button
              type="button"
              onClick={() => setContactModalOpen(true)}
              className="fe-btn-outline w-full py-2.5 text-farm-text"
            >
              Contact owner
            </button>
          </div>

          <div className="border-t border-farm-cardBorder pt-4">
            <h3 className="text-sm font-bold text-farm-text mb-1.5">Description</h3>
            <p className="text-sm text-farm-muted leading-relaxed">
              {selectedEquipment.description}
            </p>
          </div>

          <div className="border-t border-farm-cardBorder pt-4">
            <h3 className="text-sm font-bold text-farm-text mb-3">Equipment details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-farm-muted">Condition</p>
                <p className="text-base font-bold text-farm-text mt-0.5">
                  {selectedEquipment.condition || 'Good'}
                </p>
              </div>
              <div>
                <p className="text-xs text-farm-muted">Fuel</p>
                <p className="text-base font-bold text-farm-text mt-0.5">
                  {selectedEquipment.fuel || 'Diesel'}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Book Now Modal */}
      <Modal
        isOpen={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        title={`Book ${selectedEquipment.name}`}
        subtitle="Frontend demo booking — no real reservation or payment is made."
      >
        <form onSubmit={handleConfirmBooking} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">Start date</label>
              <input
                type="date"
                className="fe-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-farm-text mb-1">
                Duration ({selectedEquipment.unit}s)
              </label>
              <input
                type="number"
                min="1"
                max="30"
                className="fe-input"
                value={days}
                onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
              />
            </div>
          </div>
          <div className="rounded-lg bg-farm-sageBg px-4 py-3 flex items-center justify-between text-sm">
            <span className="text-farm-muted">Estimated total</span>
            <span className="font-bold text-farm-green text-base">
              ₹{totalAmount.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setBookModalOpen(false)} className="fe-btn-outline">
              Cancel
            </button>
            <button type="submit" className="fe-btn-primary">
              Confirm demo booking
            </button>
          </div>
        </form>
      </Modal>

      {/* Contact Owner Modal */}
      <Modal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        title="Owner contact details"
        subtitle="Sample contact information for demonstration."
      >
        <div className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-farm-cardBorder">
            <span className="text-farm-muted">Owner</span>
            <span className="font-semibold text-farm-text">{selectedEquipment.owner}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-farm-cardBorder">
            <span className="text-farm-muted">Phone</span>
            <span className="font-semibold text-farm-text">
              {selectedEquipment.ownerPhone || '+91 98231 44501'}
            </span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-farm-muted">Location</span>
            <span className="font-semibold text-farm-text">{selectedEquipment.location}</span>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => {
                setContactModalOpen(false);
                showToast(`Demo call note saved for ${selectedEquipment.owner}.`);
              }}
              className="fe-btn-primary"
            >
              Send inquiry (Demo)
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
