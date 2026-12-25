import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus, Loader2, AlertCircle } from 'lucide-react'
import AuthLayout from '../components/auth/AuthLayout'
import PasswordInput from '../components/auth/PasswordInput'
import { inputClass, labelClass, errorClass } from '../components/auth/formStyles'
import { useAuth } from '../context/AuthContext'

// Roles supported by the backend User model.
// 'admin' is intentionally NOT offered - admins are created separately.
const ROLES = [
  { value: 'farmer', label: 'Farmer', description: 'Rent equipment, hire labour, get advisories' },
  { value: 'equipment_owner', label: 'Equipment Owner', description: 'List and rent out farm equipment' },
  { value: 'labourer', label: 'Labourer', description: 'Offer your farm work services' },
]

function Register() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: '',
    address: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')
  const [apiError, setApiError] = useState('')
  const { register } = useAuth()
  const navigate = useNavigate()

  const update = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    setErrors((er) => ({ ...er, [name]: '' }))
  }

  const validate = () => {
    const er = {}
    if (!form.fullName.trim()) er.fullName = 'Full name is required'
    if (!form.email.trim()) er.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      er.email = 'Enter a valid email address'
    if (form.phone && !/^[0-9+\-\s]{7,15}$/.test(form.phone.trim()))
      er.phone = 'Enter a valid phone number'
    if (!form.password) er.password = 'Password is required'
    else if (form.password.length < 6) er.password = 'Password must be at least 6 characters'
    if (!form.confirmPassword) er.confirmPassword = 'Please confirm your password'
    else if (form.confirmPassword !== form.password) er.confirmPassword = 'Passwords do not match'
    if (!form.role) er.role = 'Please select your role'
    return er
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const er = validate()
    setErrors(er)
    if (Object.keys(er).length > 0) return

    setLoading(true)
    setNotice('')
    setApiError('')
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        password: form.password,
        role: form.role,
        address: form.address.trim() || undefined,
      })
      // Backend register does not return a token - send user to login
      navigate('/login', { state: { registered: true } })
    } catch (err) {
      setApiError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join FarmEasy and start managing your farming activities"
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {/* Full name */}
        <div>
          <label htmlFor="fullName" className={labelClass}>Full name</label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Ramesh Patil"
            value={form.fullName}
            onChange={update}
            className={inputClass}
          />
          {errors.fullName && <p className={errorClass}>{errors.fullName}</p>}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className={labelClass}>Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={update}
            className={inputClass}
          />
          {errors.email && <p className={errorClass}>{errors.email}</p>}
        </div>

        {/* Phone */}
        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone number <span className="font-normal text-stone-400">(optional)</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="98765 43210"
            value={form.phone}
            onChange={update}
            className={inputClass}
          />
          {errors.phone && <p className={errorClass}>{errors.phone}</p>}
        </div>

        {/* Role selection */}
        <div>
          <label className={labelClass}>I am a</label>
          <div className="grid gap-3 sm:grid-cols-3">
            {ROLES.map((role) => (
              <button
                key={role.value}
                type="button"
                name="role"
                value={role.value}
                onClick={() => {
                  setForm((f) => ({ ...f, role: role.value }))
                  setErrors((er) => ({ ...er, role: '' }))
                }}
                className={`rounded-xl border-2 px-4 py-3 text-center transition-all ${
                  form.role === role.value
                    ? 'border-green-600 bg-green-50 text-green-800'
                    : 'border-stone-200 bg-white text-stone-600 hover:border-green-300'
                }`}
              >
                <span className="block text-sm font-bold">{role.label}</span>
                <span className="mt-1 block text-xs leading-tight opacity-70">
                  {role.description}
                </span>
              </button>
            ))}
          </div>
          {errors.role && <p className={errorClass}>{errors.role}</p>}
        </div>

        {/* Address */}
        <div>
          <label htmlFor="address" className={labelClass}>
            Address / Village <span className="font-normal text-stone-400">(optional)</span>
          </label>
          <input
            id="address"
            name="address"
            type="text"
            placeholder="Village, District"
            value={form.address}
            onChange={update}
            className={inputClass}
          />
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className={labelClass}>Password</label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="Minimum 6 characters"
            value={form.password}
            onChange={update}
          />
          {errors.password && <p className={errorClass}>{errors.password}</p>}
        </div>

        {/* Confirm password */}
        <div>
          <label htmlFor="confirmPassword" className={labelClass}>Confirm password</label>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat your password"
            value={form.confirmPassword}
            onChange={update}
          />
          {errors.confirmPassword && <p className={errorClass}>{errors.confirmPassword}</p>}
        </div>

        {/* API error banner */}
        {apiError && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {apiError}
          </div>
        )}

        {/* Notice */}
        {notice && (
          <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {notice}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <UserPlus className="h-5 w-5" />
          )}
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-stone-600">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-green-700 hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Register
