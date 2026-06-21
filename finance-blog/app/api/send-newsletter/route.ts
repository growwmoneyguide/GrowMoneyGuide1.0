import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { sendNewsletterEmail } from '@/lib/mailer'
import { isAdminAuthenticated } from '@/lib/auth'

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { postId } = await req.json()

    // Get post details
    const { data: post, error: postError } = await getSupabaseAdmin()
      .from('posts')
      .select('*')
      .eq('id', postId)
      .single()

    if (postError || !post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    // Get all active subscribers
    const { data: subscribers, error: subError } = await getSupabaseAdmin()
      .from('subscribers')
      .select('email, name')
      .eq('active', true)

    if (subError) throw subError

    if (!subscribers || subscribers.length === 0) {
      return NextResponse.json({ message: 'No active subscribers', sent: 0 })
    }

    // Send emails in batches to avoid rate limits
    const batchSize = 10
    let sent = 0
    let failed = 0

    for (let i = 0; i < subscribers.length; i += batchSize) {
      const batch = subscribers.slice(i, i + batchSize)
      await Promise.allSettled(
        batch.map(async (sub) => {
          try {
            await sendNewsletterEmail({
              to: sub.email,
              subject: `New Article: ${post.title}`,
              postTitle: post.title,
              postExcerpt: post.excerpt || '',
              postSlug: post.slug,
              coverImage: post.cover_image,
            })
            sent++
          } catch {
            failed++
          }
        })
      )
      // Small delay between batches
      if (i + batchSize < subscribers.length) {
        await new Promise((r) => setTimeout(r, 500))
      }
    }

    return NextResponse.json({
      message: `Newsletter sent! ${sent} delivered, ${failed} failed.`,
      sent,
      failed,
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to send newsletter' }, { status: 500 })
  }
}
