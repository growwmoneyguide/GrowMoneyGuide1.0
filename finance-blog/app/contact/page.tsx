'use client'
import { useState } from 'react'
import { Mail, MessageSquare, User, Send, CheckCircle, Phone, MapPin } from 'lucide-react'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState<'idle'|'loading'|'success'|'error'>('idle')
  const [msg, setMsg] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setStatus('success')
      setMsg(data.message)
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch (err: unknown) {
      setStatus('error')
      setMsg(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 animate-fade-up">
      <div className="text-center mb-10 sm:mb-14">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary mb-3">Get in Touch</h1>
        <p className="text-secondary text-base sm:text-lg max-w-xl mx-auto">Have a question, tip, or just want to say hello? We'd love to hear from you.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
        {/* Contact info */}
        <div className="space-y-5">
          <h2 className="text-lg font-bold text-primary">Contact Info</h2>
          {[
            { icon: Mail,   label: 'Email',    value: 'hello@financeinsight.com' },
            { icon: Phone,  label: 'Phone',    value: '+1 (555) 000-0000' },
            { icon: MapPin, label: 'Location', value: 'Remote — Worldwide' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex gap-4 items-start">
              <div className="rounded-xl p-3 flex-shrink-0" style={{ background: 'var(--accent-subtle)', border: '1px solid var(--accent-border)' }}>
                <Icon className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-muted-t text-xs uppercase tracking-wider">{label}</p>
                <p className="text-primary text-sm font-medium mt-0.5">{value}</p>
              </div>
            </div>
          ))}
          <div className="card p-4 sm:p-5 mt-6">
            <p className="text-secondary text-sm leading-relaxed">
              Response time is typically within 24–48 hours. For press or collaborations, mention that in the subject.
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-2 card p-6 sm:p-8">
          {status === 'success' ? (
            <div className="flex flex-col items-center text-center gap-4 py-10 sm:py-14 animate-fade-up">
              <CheckCircle className="h-14 w-14 text-accent" />
              <h3 className="text-primary text-2xl font-bold">Message Sent!</h3>
              <p className="text-secondary">{msg}</p>
              <button onClick={() => setStatus('idle')} className="text-accent hover:underline text-sm">Send another</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <div>
                  <label className="block text-secondary text-sm font-medium mb-1.5">
                    <User className="h-3.5 w-3.5 inline mr-1" />Name <span style={{ color: '#f87171' }}>*</span>
                  </label>
                  <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="John Doe" className="input-themed" />
                </div>
                <div>
                  <label className="block text-secondary text-sm font-medium mb-1.5">
                    <Mail className="h-3.5 w-3.5 inline mr-1" />Email <span style={{ color: '#f87171' }}>*</span>
                  </label>
                  <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com" className="input-themed" />
                </div>
              </div>
              <div>
                <label className="block text-secondary text-sm font-medium mb-1.5">Subject</label>
                <input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
                  placeholder="What's this about?" className="input-themed" />
              </div>
              <div>
                <label className="block text-secondary text-sm font-medium mb-1.5">
                  <MessageSquare className="h-3.5 w-3.5 inline mr-1" />Message <span style={{ color: '#f87171' }}>*</span>
                </label>
                <textarea required rows={6} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                  placeholder="Write your message here..." className="input-themed resize-none" style={{ height: 'auto' }} />
              </div>
              {status === 'error' && <p className="text-sm" style={{ color: '#f87171' }}>{msg}</p>}
              <button type="submit" disabled={status === 'loading'} className="btn-primary w-full justify-center">
                <Send className="h-4 w-4" />
                {status === 'loading' ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
