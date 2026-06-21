import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { transporter } from '@/lib/mailer'

export async function POST(req: NextRequest) {
  try {
    const { name, email, subject, message } = await req.json()

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Name, email, and message are required' }, { status: 400 })
    }

    const { error } = await getSupabaseAdmin().from('contacts').insert({ name, email, subject, message })
    if (error) throw error

    // Notify admin via email
    try {
      await transporter.sendMail({
        from: `"${process.env.NEXT_PUBLIC_SITE_NAME}" <${process.env.GMAIL_USER}>`,
        to: process.env.GMAIL_USER,
        subject: `New Contact: ${subject || 'No subject'} — from ${name}`,
        html: `
          <div style="font-family:sans-serif;max-width:500px;">
            <h2>New Contact Message</h2>
            <p><strong>From:</strong> ${name} (${email})</p>
            <p><strong>Subject:</strong> ${subject || 'N/A'}</p>
            <p><strong>Message:</strong></p>
            <p style="background:#f4f4f4;padding:16px;border-radius:8px;">${message.replace(/\n/g, '<br/>')}</p>
          </div>
        `,
      })
    } catch (mailErr) {
      console.error('Admin notification failed:', mailErr)
    }

    return NextResponse.json({ message: 'Message sent successfully!' })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}
