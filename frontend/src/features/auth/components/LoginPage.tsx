import { useEffect, useState, type SyntheticEvent } from 'react'
import { Link ,useSearchParams } from 'react-router'
import { box } from './RegisterPage'

export default function LoginPage({ refreshSession }: { refreshSession: () => Promise<boolean> }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [twofa, setTwofa] = useState(false)
  const [code, setCode] = useState('')
  const [resetStep, setResetStep] = useState(0)
  const [resetEmail, setResetEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const passwordType = showPassword ? 'text' : 'password'

  useEffect(() => {
    async function checkPending() {
      try {
        const twofaRes = await fetch('/api/auth/2fa/pending')
        const twofa = await twofaRes.json()
        if (twofa.pending) setTwofa(true)
        const resetRes = await fetch('/api/auth/forgetPassword/pending')
        const reset = await resetRes.json()
        if (reset.pending) setResetStep(2)
        const verifiedRes = await fetch('/api/auth/forgetPassword/verified')
        const verified = await verifiedRes.json()
        if (verified.verified) setResetStep(3)
      } catch {}
    }
    checkPending()
  }, [])

  useEffect(() => {
  if (searchParams.get('error') === 'google') {
    setError('Google sign-in failed. Please try again.')
    setSearchParams({}, { replace: true })
  }
}, [searchParams, setSearchParams])

  function cancelTwoFa() {
    fetch('/api/auth/2fa/pending', { method: 'DELETE' }).catch(() => {})
    setTwofa(false)
    setCode('')
  }

  function cancelForgetPassword() {
    fetch('/api/auth/forgetPassword/pending', { method: 'DELETE' }).catch(() => {})
    setResetStep(0)
    setCode('')
    setNewPassword('')
    setConfirmNewPassword('')
    setError('')
  }

  async function verifyCode(e: SyntheticEvent) {
    e.preventDefault()
    setError('')
    try {
    const res = await fetch('/api/auth/2fa/verify', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }),
    })
    const data = await res.json().catch(() => ({}))
    if (data.error) {
      setError(data.error)
      setCode('')
      if (data.restart) setTwofa(false)
      return
    }
    await refreshSession()
  } catch {
    setError('Network error. Please try again.')
  }
  }

  async function sendResetEmail(e: SyntheticEvent) {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch('/api/auth/forgetPassword', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: resetEmail }),
      })
      if (!res.ok)
        return setError((await res.json().catch(() => ({}))).error || 'Could not send the code.')
      setCode('')
      setResetStep(2)
    } catch {
      setError('Network error. Please try again.')
    }
  }

  async function goToNewPassword(e: SyntheticEvent) {
    e.preventDefault()
    setError('')
    if (code.length !== 6)
      return setError('Enter the 6-digit code.')
    try {
      const res = await fetch('/api/auth/forgetPassword/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }),
      })
      const data = await res.json().catch(() => ({}))
      if (data.error) {
        setError(data.error)
        setCode('')
        if (data.restart) setResetStep(1)
        return
      }
      setResetStep(3)
    } catch {
      setError('Network error. Please try again.')
    }
  }

  async function saveNewPassword(e: SyntheticEvent) {
    e.preventDefault()
    setError('')
    if (newPassword !== confirmNewPassword)
      return setError('Passwords do not match.')
    if (newPassword.length < 8 || newPassword.length > 64)
      return setError('Password must be 8 to 64 characters.')
    try {
      const res = await fetch('/api/auth/forgetPassword/reset', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: newPassword }),
      })
      if (!res.ok) {
        setError((await res.json().catch(() => ({}))).error || 'Could not change the password.')
        if (res.status === 401) setResetStep(1)
        return
      }
      setResetStep(0)
      setCode('')
      setNewPassword('')
      setConfirmNewPassword('')
      setSuccess('Password changed, please log in.')
    } catch {
      setError('Network error. Please try again.')
    }
  }

  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault()
    setError('') 
    setSuccess('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ email, password }), 
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error || 'Invalid email or password.')
        return
      }
      if ((await res.json().catch(() => ({}))).twofa) return setTwofa(true)
      if (!(await refreshSession()))
        setError('Could not start your session. Please try again.')
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className=" w-full flex min-h-screen bg-[#080b10] text-zinc-100">
    <div className="flex-1 flex items-center justify-center">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-[#131a20] p-8 rounded-xl">
        <img src="/logo.webp" alt="Logo" className="w-10 h-10 mb-4" />
        <h1 className="text-xl mb-5">Log in</h1>
        <input className={`${box}`} type="email" placeholder="Email"
          value={email} onChange={e => setEmail(e.target.value)} required />
        <input className={`${box}`} type={showPassword ? 'text' : 'password'} placeholder="Password"
          value={password} onChange={e => setPassword(e.target.value)} required />
          <input type="checkbox" checked={showPassword} onChange={() => setShowPassword(!showPassword)} /> Show password
        {/* type="button" so it does not submit the login form */}
        <button type="button" onClick={() => { setError(''); setSuccess(''); setResetEmail(email); setResetStep(1) }}
          className="block text-sm text-zinc-400 mt-2 mb-3">Forgot password?</button>
        {/* show the error here only when no popup is open (popups show their own error) */}
        {error && !twofa && resetStep === 0 && <p className="text-rose-400 mb-3">{error}</p>}
        {success && <p className="text-emerald-400 mb-3">{success}</p>}
        <button disabled={loading} className="w-full py-2.5 mb-3 rounded-lg bg-[#ce2420]">Log in</button>
        <a href="/api/auth/google" className="block text-center py-2.5 mb-3 rounded-lg bg-zinc-800">Continue with Google</a>
        <Link to="/register" className="block text-center text-sm">No account? Sign up</Link>
        <Link to="/terms" className="block text-center mt-4 text-xs text-zinc-500">Terms</Link>
        <Link to="/privacy" className="block text-center mt-4 text-xs text-zinc-500">Privacy</Link>
      </form>
    </div>
    {twofa && (
      <div className="fixed inset-0 flex items-center justify-center bg-black/70">
        <form onSubmit={verifyCode} className="w-full max-w-xs bg-[#131a20] p-6 rounded-xl text-center">
          <h2 className="text-lg mb-3">Two-factor authentication</h2>
          <p className="text-sm text-zinc-400 mb-3">We sent a 6-digit code to your email.</p>
          <input className={box} inputMode="numeric" maxLength={6} placeholder="6-digit code" autoFocus
            value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} required />
          {error && <p className="text-rose-400 mb-3">{error}</p>}
          <button className="w-full py-2.5 mb-2 rounded-lg bg-[#ce2420]">Verify</button>
          <button type="button" onClick={cancelTwoFa} className="text-sm text-zinc-500">Cancel</button>
        </form>
      </div>
    )}
    {/* forget password popup 1: email */}
    {resetStep === 1 && (
      <div className="fixed inset-0 flex items-center justify-center bg-black/70">
        <form onSubmit={sendResetEmail} className="w-full max-w-xs bg-[#131a20] p-6 rounded-xl text-center">
          <h2 className="text-lg mb-3">Forgot password</h2>
          <p className="text-sm text-zinc-400 mb-3">Enter your email to receive a 6-digit code.</p>
          <input className={box} type="email" placeholder="Email" autoFocus
            value={resetEmail} onChange={e => setResetEmail(e.target.value)} required />
          {error && <p className="text-rose-400 mb-3">{error}</p>}
          <button className="w-full py-2.5 mb-2 rounded-lg bg-[#ce2420]">Send code</button>
          <button type="button" onClick={cancelForgetPassword} className="text-sm text-zinc-500">Cancel</button>
        </form>
      </div>
    )}
    {/* forget password popup 2: code */}
    {resetStep === 2 && (
      <div className="fixed inset-0 flex items-center justify-center bg-black/70">
        <form onSubmit={goToNewPassword} className="w-full max-w-xs bg-[#131a20] p-6 rounded-xl text-center">
          <h2 className="text-lg mb-3">Reset password</h2>
          <p className="text-sm text-zinc-400 mb-3">We sent a 6-digit code to your email.</p>
          <input className={box} inputMode="numeric" maxLength={6} placeholder="6-digit code" autoFocus
            value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} required />
          {error && <p className="text-rose-400 mb-3">{error}</p>}
          <button className="w-full py-2.5 mb-2 rounded-lg bg-[#ce2420]">Next</button>
          <button type="button" onClick={cancelForgetPassword} className="text-sm text-zinc-500">Cancel</button>
        </form>
      </div>
    )}
    {/* forget password popup 3: new password twice */}
    {resetStep === 3 && (
      <div className="fixed inset-0 flex items-center justify-center bg-black/70">
        <form onSubmit={saveNewPassword} className="w-full max-w-xs bg-[#131a20] p-6 rounded-xl text-center">
          <h2 className="text-lg mb-3">New password</h2>
          <input className={box}type={passwordType} placeholder="New password" autoFocus
            value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
          <input className={box} type={passwordType} placeholder="Confirm new password"
            value={confirmNewPassword} onChange={e => setConfirmNewPassword(e.target.value)} required />
          <input type="checkbox" checked={showPassword} onChange={() => setShowPassword(!showPassword)} /> Show password
          {error && <p className="text-rose-400 mb-3">{error}</p>}
          <button className="w-full py-2.5 mb-2 rounded-lg bg-[#ce2420]">Save</button>
          <button type="button" onClick={cancelForgetPassword} className="text-sm text-zinc-500">Cancel</button>
        </form>
      </div>
    )}
    </div>
  )
}