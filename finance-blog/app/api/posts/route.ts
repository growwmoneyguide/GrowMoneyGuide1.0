import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin, getSupabase } from '@/lib/supabase'
import { isAdminAuthenticated } from '@/lib/auth'
import { stripDangerousHtml } from '@/lib/contentSchema'

// GET: list posts (public gets published only, admin gets all)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const admin = await isAdminAuthenticated()
  const category = searchParams.get('category')
  const search = searchParams.get('search')
  const limit = parseInt(searchParams.get('limit') || '20')
  const page = parseInt(searchParams.get('page') || '1')
  const offset = (page - 1) * limit

  let query = (admin ? getSupabaseAdmin() : getSupabase())
    .from('posts')
    .select('id,title,slug,excerpt,cover_image,category,tags,published,views,created_at,updated_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (!admin) query = query.eq('published', true)
  if (category) query = query.eq('category', category)
  if (search) query = query.ilike('title', `%${search}%`)

  const { data, error, count } = await query

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ posts: data, total: count, page, limit })
}

// POST: create post (admin only)
export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { title, slug, excerpt, content, cover_image, category, tags, published } = body

    if (!title || !slug || !content) {
      return NextResponse.json({ error: 'Title, slug, and content are required' }, { status: 400 })
    }

    // Security-only pass — strips <script>, <style>, on*= handlers, and javascript:
    // URIs, but otherwise leaves the admin's HTML untouched (the full strict schema
    // sanitizer runs at document-import time in /api/parse-document instead, since
    // applying it here would also reformat hand-written HTML admins intentionally use).
    const safeContent = stripDangerousHtml(content)

    const { data, error } = await getSupabaseAdmin()
      .from('posts')
      .insert({ title, slug, excerpt, content: safeContent, cover_image, category, tags, published: published ?? false })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') return NextResponse.json({ error: 'Slug already exists' }, { status: 409 })
      throw error
    }

    return NextResponse.json({ post: data }, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 })
  }
}
