import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';

const FAQS = [
  {
    q: 'How do equipment rentals work in this demo?',
    a: 'Browse Rental Services, open any equipment card to inspect details, and click "Book now" to create a simulated booking stored locally in your browser.',
  },
  {
    q: 'Are real payments or government applications submitted?',
    a: 'No. FarmEasy is a frontend-only demonstration. No backend APIs, payments, real bookings, weather API calls, or government applications are processed.',
  },
  {
    q: 'How do I test different user names?',
    a: 'Open the Registration page from the Login screen or Settings, create a new demo user, and the Dashboard greeting and My Profile screen will dynamically display your name and initials.',
  },
  {
    q: 'Where can I preview the Admin Dashboard?',
    a: 'Click your profile avatar in the top-right corner and choose "Admin Dashboard", or sign in using the Admin demo account on the Login screen.',
  },
];

export default function HelpSupportPage() {
  const { showToast, navigate } = useApp();
  const [openIndex, setOpenIndex] = useState(0);
  const [message, setMessage] = useState('');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Help & Support"
        subtitle="Common questions and ways to get assistance on FarmEasy."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-7 fe-card p-6">
          <h2 className="text-[17px] font-bold text-farm-text mb-4">Frequently asked questions</h2>
          <div className="divide-y divide-farm-cardBorder">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className="py-3.5 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left text-sm font-bold text-farm-text"
                  >
                    <span>{item.q}</span>
                    <span className="text-farm-green text-lg leading-none shrink-0">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-sm text-farm-muted leading-relaxed">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 fe-card p-6 space-y-4">
          <h2 className="text-[17px] font-bold text-farm-text">Send a support note</h2>
          <p className="text-xs text-farm-muted">
            Demo message box — for agricultural specialists visit{' '}
            <button
              type="button"
              onClick={() => navigate('expert-assistance')}
              className="text-farm-green font-semibold hover:underline"
            >
              Expert Assistance
            </button>
            .
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!message.trim()) return;
              showToast('Support note logged in demo mode.');
              setMessage('');
            }}
            className="space-y-3"
          >
            <textarea
              rows="4"
              className="fe-input resize-none"
              placeholder="How can we help?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button type="submit" className="fe-btn-primary w-full py-2.5">
              Submit message (Demo)
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
