import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { isAdminAuthenticated } from '@/lib/auth'
import { stripDangerousHtml } from '@/lib/contentSchema'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data, error } = await getSupabaseAdmin().from('posts').select('*').eq('id', id).single()
  if (error) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  return NextResponse.json({ post: data })
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  try {
    const body = await req.json()
    const { title, slug, excerpt, content, cover_image, category, tags, published } = body
    const safeContent = content !== undefined ? stripDangerousHtml(content) : content

    const { data, error } = await getSupabaseAdmin()
      .from('posts')
      .update({ title, slug, excerpt, content: safeContent, cover_image, category, tags, published })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ post: data })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to update post' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const { error } = await getSupabaseAdmin().from('posts').delete().eq('id', id)
  if (error) return NextResponse.json({ error: 'Failed to delete' }, { status: 500 })
  return NextResponse.json({ message: 'Deleted' })
}
