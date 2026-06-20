import { redirect } from 'next/navigation'
import { isAdminAuthenticated } from '@/lib/auth'
import PostEditor from '@/components/PostEditor'

export default async function NewPostPage() {
  if (!(await isAdminAuthenticated())) redirect('/admin')
  return <PostEditor mode="new" />
}
