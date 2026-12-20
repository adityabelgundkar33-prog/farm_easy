import { useState } from 'react';
import AuthLayout from '../layouts/AuthLayout';
import { useApp } from '../context/AppContext';

export default function RegisterPage() {
  const { register, navigate } = useApp();
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    location: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!form.mobile.trim() || form.mobile.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!form.role) {
      setError('Please select your role.');
      return;
    }

    const res = register(form);
    if (!res.ok) {
      setError(res.error);
    } else {
      setError('');
    }
  };

  return (
    <AuthLayout
      headline="Create your account"
      subtitle="Get access to services that support your everyday farming needs."
    >
      <div className="fe-card rounded-2xl p-7 sm:p-9">
        <h2 className="text-[24px] font-bold text-farm-text tracking-[-0.02em]">
          Create an account
        </h2>
        <p className="mt-1 text-sm text-farm-muted">Enter your details to get started.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="text-xs font-medium text-[#8E3535] bg-[#FDF3F3] border border-[#E7C2C2] rounded-lg px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-farm-text mb-1">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Enter your full name"
              className="fe-input"
            />
          </div>

          <div>
            <label htmlFor="reg-mobile" className="block text-xs font-semibold text-farm-text mb-1">
              Mobile number
            </label>
            <input
              id="reg-mobile"
              type="tel"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              placeholder="Enter mobile number"
              className="fe-input"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-farm-text mb-1">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Enter email address"
              className="fe-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="reg-pass" className="block text-xs font-semibold text-farm-text mb-1">
                Password
              </label>
              <input
                id="reg-pass"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Create password"
                className="fe-input"
              />
            </div>
            <div>
              <label htmlFor="reg-confirm" className="block text-xs font-semibold text-farm-text mb-1">
                Confirm password
              </label>
              <input
                id="reg-confirm"
                type="password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                className="fe-input"
              />
            </div>
          </div>

          <div>
            <select
              id="reg-role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="fe-input"
            >
              <option value="" disabled>Select Your Role</option>
              <option value="Farmer">Farmer</option>
              <option value="Equipment Owner">Equipment Owner</option>
              <option value="Labourer">Labourer</option>
            </select>
          </div>

          <div>
            <label htmlFor="reg-location" className="block text-xs font-semibold text-farm-text mb-1">
              Farm location
            </label>
            <input
              id="reg-location"
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Village, district, state"
              className="fe-input"
            />
          </div>

          <button type="submit" className="fe-btn-primary w-full py-2.5 mt-2">
            Create account
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-farm-muted">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('login')}
            className="text-farm-green font-bold hover:underline"
          >
            Login
          </button>
        </p>
      </div>
    </AuthLayout>
  );
}
