import { useState, type SyntheticEvent } from 'react'
import { Link } from 'react-router'
export const box = "w-full p-2.5 mb-3 rounded-lg bg-zinc-900 border border-zinc-800"

export default function RegisterPage({ refreshSession }: { refreshSession: () => Promise<boolean> }) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const passwordType = showPassword ? 'text' : 'password'

  async function handleSubmit(e: SyntheticEvent)
  {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
      const rule = /^[a-zA-Z0-9_]{4,20}$/
    if (!rule.test(username))
      return setError('Username must be 4-20 letters, numbers or _')
    if (!rule.test(firstName) || !rule.test(lastName))
      return setError('First and last name must be 4-20 letters, numbers or _')
    if (password.length < 8 || password.length > 64)
      return setError('Password must be 8 to 64 characters.')
    setLoading(true)
    try {
      const res = await fetch(`/api/auth/register`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, lastName, username, email, password }),
      })
      if (!res.ok)
      {
        const data = await res.json().catch(() =>({}))
        setError(data.error || 'Registration failed. Please check your details.')
        return;
      }
      if (!(await refreshSession()))
        setError('Could not start your session, Please try again.')
    }
    catch {
      setError('Network error. Please try again.')
    }
    finally {
    setLoading(false)
  }
  }
    return (
    <div className=" w-full flex min-h-screen bg-[#080b10] text-zinc-100">
    <div className="flex-1 flex items-center justify-center">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-[#131a20] p-8 rounded-xl">
        <img src="/logo.webp" alt="Logo" className="w-10 h-10 mb-4" />
        <h1 className="text-xl mb-5">Create account</h1>
        <input className={`${box}`} placeholder="First name" value={firstName} onChange={e => setFirstName(e.target.value)} required  />
        <input className={`${box}`} placeholder="Last name" value={lastName} onChange={e => setLastName(e.target.value)} required />
        <input className={`${box}`} placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required />
        <input className={`${box}`} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input className={`${box}`} type={passwordType} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
        <input className={`${box}`} type={passwordType} placeholder="Confirm password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
          <input type="checkbox" checked={showPassword} onChange={() => setShowPassword(!showPassword)} /> Show password
        {error && <p className="text-rose-400 mb-3">{error}</p>}
        <button disabled={loading} className="w-full py-2.5 mb-3 rounded-lg bg-[#ce2420]">Create account</button>
        <a href="/api/auth/google" className="block text-center py-2.5 mb-3 rounded-lg bg-zinc-800">Continue with Google</a>
        <Link to="/login" className="block text-center text-sm">Have an account? Log in</Link>
        <Link to="/terms" className="block text-center mt-4 text-xs text-zinc-500">Terms</Link>
        <Link to="/privacy" className="block text-center mt-4 text-xs text-zinc-500">Privacy</Link>
      </form>
    </div>
    </div>
  )
}