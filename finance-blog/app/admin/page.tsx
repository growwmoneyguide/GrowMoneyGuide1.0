'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { TrendingUp, Lock, Eye, EyeOff } from 'lucide-react'

export default function AdminPage() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [errMsg, setErrMsg] = useState('')
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error)
      }
      router.push('/admin/dashboard')
      router.refresh()
    } catch (err: unknown) {
      setStatus('error')
      setErrMsg(err instanceof Error ? err.message : 'Login failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-base)' }}>
      <div className="w-full max-w-md animate-fade-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link_Logo />
          <p className="text-secondary text-sm mt-1">Admin Panel</p>
        </div>

        <div className="card p-7 sm:p-8">
          <div className="flex items-center gap-3 mb-7">
            <div className="rounded-xl p-3" style={{ background: 'var(--accent-subtle)', border: '1px solid var(--accent-border)' }}>
              <Lock className="h-5 w-5 text-accent" />
            </div>
            <div>
              <h1 className="text-primary font-bold text-lg">Sign In</h1>
              <p className="text-muted-t text-xs">Access the admin dashboard</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-secondary text-sm font-medium mb-1.5">Username</label>
              <input
                required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
                placeholder="admin" className="input-themed" autoComplete="username"
              />
            </div>
            <div>
              <label className="block text-secondary text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <input
                  required type={showPass ? 'text' : 'password'}
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••" className="input-themed pr-11" autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-t hover:text-secondary transition-colors p-1">
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            {status === 'error' && <p className="text-sm" style={{ color: '#f87171' }}>{errMsg}</p>}
            <button type="submit" disabled={status === 'loading'} className="btn-primary w-full justify-center mt-1">
              {status === 'loading' ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

function Link_Logo() {
  return (
    <div className="flex items-center justify-center gap-2 font-extrabold text-primary text-xl">
      <span className="bg-emerald-500 rounded-lg p-2 flex items-center">
        <TrendingUp className="h-5 w-5 text-white" />
      </span>
      Finance<span className="text-accent">Insight</span>
    </div>
  )
}
