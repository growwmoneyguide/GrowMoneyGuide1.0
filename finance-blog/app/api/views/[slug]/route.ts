import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  const { data: post } = await getSupabaseAdmin()
    .from('posts')
    .select('id, views')
    .eq('slug', slug)
    .single()

  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await getSupabaseAdmin()
    .from('posts')
    .update({ views: (post.views || 0) + 1 })
    .eq('slug', slug)

  return NextResponse.json({ views: post.views + 1 })
}
