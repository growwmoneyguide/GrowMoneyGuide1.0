import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { sendWelcomeEmail } from '@/lib/mailer'

export async function POST(req: NextRequest) {
  try {
    const { email, name } = await req.json()

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
    }

    // Check if already subscribed
    const { data: existing } = await getSupabaseAdmin()
      .from('subscribers')
      .select('id, active')
      .eq('email', email)
      .single()

    if (existing) {
      if (existing.active) {
        return NextResponse.json({ error: 'Already subscribed!' }, { status: 409 })
      }
      // Re-activate
      await getSupabaseAdmin().from('subscribers').update({ active: true }).eq('email', email)
      return NextResponse.json({ message: 'Welcome back! Subscription reactivated.' })
    }

    const { error } = await getSupabaseAdmin().from('subscribers').insert({ email, name: name || null })
    if (error) throw error

    // Send welcome email — log failure clearly but don't block the subscription itself.
    // The person is subscribed either way; if the email fails we surface a warning so
    // it's visible in Vercel's function logs (Project → Logs) instead of silently vanishing.
    let emailWarning: string | null = null
    try {
      await sendWelcomeEmail({ to: email, name })
    } catch (mailErr) {
      console.error('[subscribe] Welcome email failed to send:', mailErr instanceof Error ? mailErr.message : mailErr)
      emailWarning = 'Subscribed, but the welcome email could not be sent. Check GMAIL_USER / GMAIL_APP_PASSWORD in your environment variables.'
    }

    return NextResponse.json({
      message: emailWarning ? 'Subscribed successfully!' : 'Subscribed successfully!',
      warning: emailWarning,
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const email = searchParams.get('email')

    if (!email) return NextResponse.json({ error: 'Email required' }, { status: 400 })

    await getSupabaseAdmin().from('subscribers').update({ active: false }).eq('email', email)

    return NextResponse.json({ message: 'Unsubscribed successfully.' })
  } catch {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
