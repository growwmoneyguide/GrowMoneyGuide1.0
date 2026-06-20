import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { sendWelcomeEmail } from '@/lib/mailer'

export async function POST(req: NextRequest) {
  try {
    const { email, name } = await req.json()

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
    }

    // Check if already subscribed
    const { data: existing } = await supabaseAdmin
      .from('subscribers')
      .select('id, active')
      .eq('email', email)
      .single()

    if (existing) {
      if (existing.active) {
        return NextResponse.json({ error: 'Already subscribed!' }, { status: 409 })
      }
      // Re-activate
      await supabaseAdmin.from('subscribers').update({ active: true }).eq('email', email)
      return NextResponse.json({ message: 'Welcome back! Subscription reactivated.' })
    }

    const { error } = await supabaseAdmin.from('subscribers').insert({ email, name: name || null })
    if (error) throw error

    // Send welcome email
    try {
      await sendWelcomeEmail({ to: email, name })
    } catch (mailErr) {
      console.error('Welcome email failed:', mailErr)
    }

    return NextResponse.json({ message: 'Subscribed successfully!' })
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

    await supabaseAdmin.from('subscribers').update({ active: false }).eq('email', email)

    return NextResponse.json({ message: 'Unsubscribed successfully.' })
  } catch {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
