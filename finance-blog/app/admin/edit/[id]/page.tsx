import { redirect, notFound } from 'next/navigation'
import { isAdminAuthenticated } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import PostEditor from '@/components/PostEditor'

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) redirect('/admin')

  const { id } = await params
  const { data: post } = await getSupabaseAdmin().from('posts').select('*').eq('id', id).single()
  if (!post) notFound()

  return <PostEditor mode="edit" post={post} />
}
