'use client'
import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Save, Eye, EyeOff, Image as ImageIcon, X, Send, ArrowLeft, Tag, Plus, TrendingUp, FileUp, AlertTriangle } from 'lucide-react'
import { Post } from '@/types'

const CATEGORIES = ['Stock Market', 'Personal Finance', 'Crypto', 'Investing', 'Economy', 'Real Estate', 'Taxation', 'General']

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

interface Props { post?: Post; mode: 'new' | 'edit' }

export default function PostEditor({ post, mode }: Props) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const docFileRef = useRef<HTMLInputElement>(null)
  const contentRef = useRef<HTMLTextAreaElement>(null)

  const [form, setForm] = useState({
    title:       post?.title       || '',
    slug:        post?.slug        || '',
    excerpt:     post?.excerpt     || '',
    content:     post?.content     || '',
    cover_image: post?.cover_image || '',
    category:    post?.category    || 'General',
    tags:        post?.tags        || [] as string[],
    published:   post?.published   ?? false,
  })
  const [tagInput, setTagInput]   = useState('')
  const [uploading, setUploading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [importWarning, setImportWarning] = useState('')
  const [saving, setSaving]       = useState(false)
  const [preview, setPreview]     = useState(false)
  const [error, setError]         = useState('')
  const [success, setSuccess]     = useState('')
  const [mobileTab, setMobileTab] = useState<'content' | 'settings'>('content')

  const handleTitleChange = (val: string) =>
    setForm(f => ({ ...f, title: val, slug: mode === 'new' ? slugify(val) : f.slug }))

  const uploadFile = async (file: File): Promise<string | null> => {
    setUploading(true)
    const fd = new FormData(); fd.append('file', file)
    const res  = await fetch('/api/upload', { method: 'POST', body: fd })
    const data = await res.json()
    setUploading(false)
    if (data.url) return data.url
    setError(data.error || 'Upload failed')
    return null
  }

  const handleCoverUpload = async (file: File) => {
    const url = await uploadFile(file)
    if (url) setForm(f => ({ ...f, cover_image: url }))
  }

  const insertImageInContent = async (file: File) => {
    const url = await uploadFile(file)
    if (!url) return
    const tag = `\n<img src="${url}" alt="image" />\n`
    const ta = contentRef.current
    if (ta) {
      const s = ta.selectionStart
      setForm(f => ({ ...f, content: f.content.slice(0, s) + tag + f.content.slice(s) }))
    } else {
      setForm(f => ({ ...f, content: f.content + tag }))
    }
  }

  // Imports a .docx, .pdf, or .txt file as the post's content. The server-side
  // /api/parse-document route converts whichever format was uploaded into HTML
  // that's already been run through the schema sanitizer (lib/contentSchema.ts),
  // so it's guaranteed to only contain tags the site's stylesheet supports —
  // the design can't break regardless of how messy the source document was.
  const handleDocumentImport = async (file: File) => {
    setImporting(true)
    setError('')
    setImportWarning('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/parse-document', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Import failed')

      // Replace content if empty, otherwise append at cursor / end — avoids
      // silently destroying anything already written.
      setForm(f => ({
        ...f,
        content: f.content.trim() ? `${f.content}\n\n${data.html}` : data.html,
      }))
      if (data.warning) setImportWarning(data.warning)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to import document')
    }
    setImporting(false)
  }

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !form.tags.includes(t)) setForm(f => ({ ...f, tags: [...f.tags, t] }))
    setTagInput('')
  }

  const handleSave = async (publishOverride?: boolean) => {
    setSaving(true); setError(''); setSuccess('')
    const body = { ...form, published: publishOverride !== undefined ? publishOverride : form.published }
    try {
      const url    = mode === 'edit' ? `/api/posts/${post!.id}` : '/api/posts'
      const method = mode === 'edit' ? 'PUT' : 'POST'
      const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data   = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSuccess(mode === 'edit' ? 'Saved!' : 'Created!')
      if (mode === 'new') router.push('/admin/dashboard')
      else router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save failed')
    }
    setSaving(false)
  }

  const inputStyle = {
    background: 'var(--bg-input)',
    border: '1px solid var(--border)',
    color: 'var(--text-primary)',
    borderRadius: '0.5rem',
    padding: '0.625rem 0.875rem',
    fontSize: '0.875rem',
    width: '100%',
    outline: 'none',
  } as React.CSSProperties

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      {/* Sticky toolbar */}
      <div className="sticky top-0 z-40 border-b" style={{ background: 'var(--bg-nav)', borderColor: 'var(--border)', backdropFilter: 'blur(12px)' }}>
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 flex-wrap">
          <button onClick={() => router.push('/admin/dashboard')}
            className="flex items-center gap-2 text-secondary hover:text-primary text-sm transition-colors">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>

          {/* Mobile tab switcher */}
          <div className="flex sm:hidden rounded-lg overflow-hidden border text-xs" style={{ borderColor: 'var(--border)' }}>
            {(['content', 'settings'] as const).map(tab => (
              <button key={tab} onClick={() => setMobileTab(tab)}
                className="px-3 py-1.5 capitalize transition-colors"
                style={mobileTab === tab
                  ? { background: 'var(--accent)', color: '#fff' }
                  : { background: 'var(--bg-card)', color: 'var(--text-secondary)' }}>
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
            {error   && <span className="text-xs" style={{ color: '#f87171' }}>{error}</span>}
            {success && <span className="text-xs text-accent">{success}</span>}
            <button onClick={() => setPreview(!preview)}
              className="btn-outline text-xs sm:text-sm" style={{ padding: '0.4rem 0.75rem', minHeight: '34px', borderRadius: '0.5rem' }}>
              {preview ? <><EyeOff className="h-3.5 w-3.5" /><span className="hidden sm:inline">Edit</span></>
                       : <><Eye className="h-3.5 w-3.5" /><span className="hidden sm:inline">Preview</span></>}
            </button>
            <button onClick={() => handleSave(false)} disabled={saving}
              className="btn-outline text-xs sm:text-sm" style={{ padding: '0.4rem 0.75rem', minHeight: '34px', borderRadius: '0.5rem' }}>
              <Save className="h-3.5 w-3.5" /><span className="hidden sm:inline">Draft</span>
            </button>
            <button onClick={() => handleSave(true)} disabled={saving}
              className="btn-primary text-xs sm:text-sm" style={{ padding: '0.4rem 0.875rem', minHeight: '34px', borderRadius: '0.5rem' }}>
              <Send className="h-3.5 w-3.5" />{form.published ? 'Update' : 'Publish'}
            </button>
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6">

          {/* Content column — hidden on mobile when settings tab active */}
          <div className={`lg:col-span-2 space-y-4 ${mobileTab === 'settings' ? 'hidden lg:block' : ''}`}>
            {/* Title */}
            <input value={form.title} onChange={e => handleTitleChange(e.target.value)}
              placeholder="Post title…"
              className="w-full bg-transparent text-primary text-2xl sm:text-3xl font-extrabold placeholder-muted-t border-none outline-none"
              style={{ color: 'var(--text-primary)' }} />

            {/* Slug */}
            <div className="flex items-center gap-2 text-xs text-muted-t">
              <span className="shrink-0">Slug:</span>
              <input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: slugify(e.target.value) }))}
                className="flex-1 max-w-xs"
                style={{ ...inputStyle, padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} />
            </div>

            {/* Excerpt */}
            <textarea rows={2} value={form.excerpt} onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))}
              placeholder="Short excerpt shown on cards and in newsletter emails…"
              className="resize-none"
              style={{ ...inputStyle, borderRadius: '0.75rem', padding: '0.75rem 1rem', lineHeight: '1.6' }} />

            {/* Content editor */}
            <div className="card overflow-hidden">
              {/* Editor toolbar */}
              <div className="px-3 sm:px-4 py-2 border-b flex items-center gap-3 flex-wrap" style={{ borderColor: 'var(--border)' }}>
                <span className="text-muted-t text-xs font-medium">Content — HTML supported</span>
                <input type="file" accept="image/*" ref={fileRef} className="hidden"
                  onChange={e => { if (e.target.files?.[0]) insertImageInContent(e.target.files[0]); if (fileRef.current) fileRef.current.value = '' }} />
                <button onClick={() => fileRef.current?.click()} disabled={uploading}
                  className="flex items-center gap-1 text-xs text-muted-t hover:text-accent transition-colors disabled:opacity-50">
                  <ImageIcon className="h-3.5 w-3.5" />
                  {uploading ? 'Uploading…' : 'Insert Image'}
                </button>
                <span className="text-muted-t" style={{ opacity: 0.4 }}>|</span>
                <input type="file" accept=".docx,.pdf,.txt,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf,text/plain"
                  ref={docFileRef} className="hidden"
                  onChange={e => { if (e.target.files?.[0]) handleDocumentImport(e.target.files[0]); if (docFileRef.current) docFileRef.current.value = '' }} />
                <button onClick={() => docFileRef.current?.click()} disabled={importing}
                  className="flex items-center gap-1 text-xs text-muted-t hover:text-accent transition-colors disabled:opacity-50">
                  <FileUp className="h-3.5 w-3.5" />
                  {importing ? 'Importing…' : 'Import Word / PDF / Text'}
                </button>
              </div>

              {importWarning && (
                <div className="px-3 sm:px-4 py-2 text-xs flex items-start gap-2" style={{ background: 'var(--accent-subtle)', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }}>
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: '#fb923c' }} />
                  {importWarning}
                </div>
              )}

              {preview ? (
                <div className="prose-finance p-4 sm:p-6 min-h-96"
                  dangerouslySetInnerHTML={{ __html: form.content || `<p style="color:var(--text-muted)">Nothing to preview yet…</p>` }} />
              ) : (
                <textarea ref={contentRef} rows={22} value={form.content}
                  onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                  placeholder={'Write your article here…\n\nHTML is fully supported:\n<h2>Section Title</h2>\n<p>Your paragraph</p>\n<ul><li>Bullet</li></ul>\n<blockquote>Quote</blockquote>\n<img src="url" alt="caption" />'}
                  className="w-full font-mono resize-none outline-none px-4 py-4 text-sm"
                  style={{ background: 'transparent', color: 'var(--text-secondary)', lineHeight: '1.7' }} />
              )}
            </div>
          </div>

          {/* Sidebar — hidden on mobile when content tab active */}
          <div className={`${mobileTab === 'content' ? 'hidden lg:block' : ''}`}>
            <SidebarPanel />
          </div>
        </div>
      </div>
    </div>
  )

  function SidebarPanel() {
    return (
      <div className="space-y-4">
        <div className="card p-4">
          <p className="text-primary text-sm font-semibold mb-3">Cover Image</p>
          {form.cover_image ? (
            <div className="relative rounded-lg overflow-hidden">
              <Image src={form.cover_image} alt="cover" width={400} height={200} className="object-cover w-full h-32" />
              <button onClick={() => setForm(f => ({ ...f, cover_image: '' }))}
                className="absolute top-2 right-2 rounded-full p-1" style={{ background: 'rgba(0,0,0,0.6)' }}>
                <X className="h-4 w-4 text-white" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center gap-2 border-2 border-dashed rounded-lg p-5 cursor-pointer text-muted-t hover:text-accent transition-colors"
              style={{ borderColor: 'var(--border)' }}>
              <ImageIcon className="h-7 w-7" />
              <span className="text-xs text-center">{uploading ? 'Uploading…' : 'Click to upload cover'}</span>
              <input type="file" accept="image/*" className="hidden"
                onChange={e => { if (e.target.files?.[0]) handleCoverUpload(e.target.files[0]) }} />
            </label>
          )}
          <p className="text-muted-t text-xs mt-2 mb-1">Or paste URL:</p>
          <input value={form.cover_image} onChange={e => setForm(f => ({ ...f, cover_image: e.target.value }))}
            placeholder="https://…" style={{ ...inputStyle, padding: '0.5rem 0.75rem', fontSize: '0.75rem' }} />
        </div>

        <div className="card p-4">
          <p className="text-primary text-sm font-semibold mb-3">Category</p>
          <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            style={{ ...inputStyle, padding: '0.625rem 0.75rem' }}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="card p-4">
          <p className="text-primary text-sm font-semibold mb-3 flex items-center gap-2">
            <Tag className="h-4 w-4" /> Tags
          </p>
          <div className="flex gap-2 mb-3">
            <input value={tagInput} onChange={e => setTagInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
              placeholder="Add tag…" style={{ ...inputStyle, padding: '0.5rem 0.75rem', fontSize: '0.75rem' }} />
            <button onClick={addTag} className="btn-primary shrink-0"
              style={{ padding: '0.5rem 0.75rem', borderRadius: '0.5rem', minHeight: '36px' }}>
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {form.tags.map(tag => (
              <span key={tag} className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border"
                style={{ background: 'var(--bg-muted)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
                #{tag}
                <button onClick={() => setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }))}
                  className="text-muted-t hover:text-red-400"><X className="h-3 w-3" /></button>
              </span>
            ))}
          </div>
        </div>

        <div className="card p-4">
          <p className="text-primary text-sm font-semibold mb-3">Status</p>
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <button type="button" onClick={() => setForm(f => ({ ...f, published: !f.published }))}
              className="relative w-11 h-6 rounded-full transition-colors shrink-0"
              style={{ background: form.published ? 'var(--accent)' : 'var(--bg-muted)', border: '1px solid var(--border)' }}>
              <span className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                style={{ transform: form.published ? 'translateX(20px)' : 'translateX(0)' }} />
            </button>
            <span className="text-secondary text-sm">{form.published ? 'Published' : 'Draft'}</span>
          </label>
        </div>
      </div>
    )
  }
}
