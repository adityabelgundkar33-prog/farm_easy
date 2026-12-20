import { useState } from 'react';
import AuthLayout from '../layouts/AuthLayout';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

export default function LoginPage() {
  const { login, navigate, showToast } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Please enter your mobile number or email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    const result = login(identifier, password);
    if (!result.ok) {
      setError(result.error);
    } else {
      setError('');
    }
  };

  return (
    <AuthLayout
      headline="Simplifying farming, one useful service at a time."
      subtitle="Equipment, labor, weather and farming information in one simple platform."
    >
      <div className="fe-card rounded-2xl p-7 sm:p-10">
        <h2 className="text-[24px] font-bold text-farm-text tracking-[-0.02em]">
          Welcome back
        </h2>
        <p className="mt-1 text-sm text-farm-muted">Login to your FarmEasy account</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          {error && (
            <div className="text-xs font-medium text-[#8E3535] bg-[#FDF3F3] border border-[#E7C2C2] rounded-lg px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="login-identifier"
              className="block text-xs font-semibold text-farm-text mb-1.5"
            >
              Mobile number or email
            </label>
            <input
              id="login-identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter mobile number or email"
              className="fe-input py-2.5"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-farm-text mb-1.5"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="fe-input py-2.5"
            />
          </div>

          <div className="flex items-center justify-between text-xs pt-0.5">
            <label className="inline-flex items-center gap-2 text-farm-muted cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-farm-inputBorder accent-farm-green"
              />
              Remember me
            </label>
            <button
              type="button"
              onClick={() => setForgotOpen(true)}
              className="font-semibold text-farm-greenDark hover:underline"
            >
              Forgot password?
            </button>
          </div>

          <button type="submit" className="fe-btn-primary w-full py-2.5 text-sm">
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-xs font-semibold text-farm-greenDark">
          New to FarmEasy?{' '}
          <button
            type="button"
            onClick={() => navigate('register')}
            className="text-farm-green hover:underline font-bold"
          >
            Register
          </button>
        </p>
      </div>

      {/* Subtle demo credentials hint beneath the card */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-farm-muted">
        <button
          type="button"
          onClick={() => {
            setIdentifier('vishwajit@example.com');
            setPassword('password123');
            setError('');
          }}
          className="hover:text-farm-green underline underline-offset-2"
        >
          Fill Farmer demo
        </button>
        <span>•</span>
        <button
          type="button"
          onClick={() => {
            setIdentifier('admin@farmeasy.in');
            setPassword('admin123');
            setError('');
          }}
          className="hover:text-farm-green underline underline-offset-2"
        >
          Fill Admin demo
        </button>
      </div>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset password"
        subtitle="Frontend demo only — no real email is sent."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            showToast('Demo password reset link simulated locally.');
            setForgotOpen(false);
            setResetEmail('');
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-farm-text mb-1">
              Registered email or mobile
            </label>
            <input
              type="text"
              className="fe-input"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setForgotOpen(false)} className="fe-btn-outline">
              Cancel
            </button>
            <button type="submit" className="fe-btn-primary">
              Send demo link
            </button>
          </div>
        </form>
      </Modal>
    </AuthLayout>
  );
}
