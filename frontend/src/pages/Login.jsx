import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn, Loader2, AlertCircle } from 'lucide-react'
import AuthLayout from '../components/auth/AuthLayout'
import PasswordInput from '../components/auth/PasswordInput'
import { inputClass, labelClass, errorClass } from '../components/auth/formStyles'
import { useAuth } from '../context/AuthContext'

function Login() {
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')
  const [apiError, setApiError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const update = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
    setErrors((er) => ({ ...er, [name]: '' }))
  }

  const validate = () => {
    const er = {}
    if (!form.email.trim()) er.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      er.email = 'Enter a valid email address'
    if (!form.password) er.password = 'Password is required'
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
      const user = await login(form.email.trim(), form.password)
      navigate(`/dashboard/${user.role}`)
    } catch (err) {
      setApiError(
        err.response?.data?.message || 'Login failed. Please check your credentials.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to access your FarmEasy dashboard"
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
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

        {/* Password */}
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className={labelClass}>Password</label>
            <a
              href="#forgot"
              className="text-sm font-medium text-green-700 hover:text-green-800 hover:underline"
            >
              Forgot password?
            </a>
          </div>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={form.password}
            onChange={update}
          />
          {errors.password && <p className={errorClass}>{errors.password}</p>}
        </div>

        {/* Remember me */}
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-stone-600">
          <input
            type="checkbox"
            name="remember"
            checked={form.remember}
            onChange={update}
            className="h-4 w-4 rounded border-stone-300 accent-green-700"
          />
          Remember me
        </label>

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
            <LogIn className="h-5 w-5" />
          )}
          {loading ? 'Logging in...' : 'Log In'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-stone-600">
        Don't have an account?{' '}
        <Link to="/register" className="font-semibold text-green-700 hover:underline">
          Create one
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Login
