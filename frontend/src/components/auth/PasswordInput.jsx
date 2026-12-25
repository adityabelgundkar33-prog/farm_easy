import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

// Reusable password input with show/hide toggle.
// Props: all standard input props (value, onChange, placeholder, id, name, required...)
function PasswordInput({ id, ...props }) {
  const [show, setShow] = useState(false)

  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        {...props}
        className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 pr-12 text-stone-900 placeholder-stone-400 transition-all focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20"
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 transition-colors hover:text-green-700"
        aria-label={show ? 'Hide password' : 'Show password'}
        tabIndex={-1}
      >
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  )
}

export default PasswordInput
