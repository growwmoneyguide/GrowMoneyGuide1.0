import { NextRequest, NextResponse } from 'next/server'
import { transporter } from '@/lib/mailer'
import { isAdminAuthenticated } from '@/lib/auth'

// Visit /api/test-email while logged into /admin to verify your Gmail SMTP config.
// Sends a test email to GMAIL_USER itself so you don't need to provide a recipient.
export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized — log into /admin first' }, { status: 401 })
  }

  const checks = {
    GMAIL_USER: !!process.env.GMAIL_USER,
    GMAIL_APP_PASSWORD: !!process.env.GMAIL_APP_PASSWORD,
    NEXT_PUBLIC_SITE_URL: !!process.env.NEXT_PUBLIC_SITE_URL,
  }

  const missing = Object.entries(checks).filter(([, present]) => !present).map(([key]) => key)
  if (missing.length > 0) {
    return NextResponse.json({
      ok: false,
      error: `Missing environment variables: ${missing.join(', ')}`,
      checks,
    }, { status: 500 })
  }

  try {
    await transporter.sendMail({
      from: `"${process.env.NEXT_PUBLIC_SITE_NAME || 'Blog'} Test" <${process.env.GMAIL_USER}>`,
      to: process.env.GMAIL_USER,
      subject: 'Test email — your blog email config works ✅',
      html: `<p>If you're reading this, your GMAIL_USER and GMAIL_APP_PASSWORD are configured correctly and emails will send normally.</p>`,
    })
    return NextResponse.json({ ok: true, message: `Test email sent successfully to ${process.env.GMAIL_USER}. Check that inbox.`, checks })
  } catch (err) {
    return NextResponse.json({
      ok: false,
      error: err instanceof Error ? err.message : 'Unknown error sending test email',
      hint: 'Common causes: GMAIL_APP_PASSWORD is wrong/expired, 2FA not enabled on the Gmail account, or spaces left in the App Password.',
      checks,
    }, { status: 500 })
  }
}
