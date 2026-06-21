import nodemailer from 'nodemailer'

function getTransporter() {
  const user = process.env.GMAIL_USER
  const pass = process.env.GMAIL_APP_PASSWORD

  if (!user || !pass) {
    throw new Error(
      'Email not configured: GMAIL_USER and/or GMAIL_APP_PASSWORD environment variables are missing. ' +
      'Add them in Vercel → Settings → Environment Variables, then redeploy.'
    )
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
    // Slightly slower but more reliable for transactional/bulk sends — reduces throttling flags
    pool: true,
    maxConnections: 1,
    maxMessages: 50,
  })
}

type MailOptions = Parameters<ReturnType<typeof nodemailer.createTransport>['sendMail']>[0]
export const transporter = { sendMail: (opts: MailOptions) => getTransporter().sendMail(opts) }

// Strips HTML tags down to a readable plain-text version.
// Emails with ONLY an HTML body (no text/plain part) are a major spam signal —
// every send below now includes both.
function htmlToText(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&rarr;/g, '->')
    .replace(/\s+/g, ' ')
    .trim()
}

export async function sendNewsletterEmail({
  to,
  subject,
  postTitle,
  postExcerpt,
  postSlug,
  coverImage,
}: {
  to: string
  subject: string
  postTitle: string
  postExcerpt: string
  postSlug: string
  coverImage?: string | null
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'GrowMoneyGuide'
  const postUrl = `${siteUrl}/blog/${postSlug}`
  const unsubscribeUrl = `${siteUrl}/subscription?unsubscribe=true&email=${encodeURIComponent(to)}`

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0f172a 0%,#1e3a5f 100%);padding:32px 40px;">
              <h1 style="margin:0;color:#10b981;font-size:24px;font-weight:800;letter-spacing:-0.5px;">${siteName}</h1>
              <p style="margin:4px 0 0;color:#94a3b8;font-size:13px;">Your trusted finance intelligence</p>
            </td>
          </tr>

          <!-- New post badge -->
          <tr>
            <td style="padding:32px 40px 0;">
              <span style="background:#ecfdf5;color:#059669;font-size:11px;font-weight:700;padding:4px 12px;border-radius:20px;text-transform:uppercase;letter-spacing:1px;">New Article</span>
            </td>
          </tr>

          <!-- Cover image -->
          ${coverImage ? `
          <tr>
            <td style="padding:20px 40px 0;">
              <img src="${coverImage}" alt="${postTitle}" style="width:100%;border-radius:8px;display:block;" />
            </td>
          </tr>` : ''}

          <!-- Content -->
          <tr>
            <td style="padding:24px 40px 32px;">
              <h2 style="margin:0 0 12px;color:#0f172a;font-size:26px;font-weight:700;line-height:1.3;">${postTitle}</h2>
              <p style="margin:0 0 28px;color:#475569;font-size:15px;line-height:1.7;">${postExcerpt}</p>
              <a href="${postUrl}" style="display:inline-block;background:#10b981;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:700;font-size:15px;">Read Full Article →</a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f8fafc;padding:24px 40px;border-top:1px solid #e2e8f0;">
              <p style="margin:0;color:#94a3b8;font-size:12px;line-height:1.6;">
                You're receiving this because you subscribed to ${siteName} at ${siteUrl}.<br/>
                <a href="${unsubscribeUrl}" style="color:#10b981;text-decoration:none;">Unsubscribe</a> ·
                <a href="${siteUrl}" style="color:#10b981;text-decoration:none;">Visit Website</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `

  const text = `${postTitle}\n\n${postExcerpt}\n\nRead the full article: ${postUrl}\n\n---\nYou're receiving this because you subscribed to ${siteName}.\nUnsubscribe: ${unsubscribeUrl}`

  return transporter.sendMail({
    from: `"${siteName}" <${process.env.GMAIL_USER}>`,
    replyTo: process.env.GMAIL_USER,
    to,
    subject,
    html,
    text,
    // List-Unsubscribe is the single biggest spam-score factor for bulk mail.
    // It lets Gmail/Outlook show a native "Unsubscribe" button next to the sender
    // name, which providers treat as a strong signal of a legitimate mailing list.
    headers: {
      'List-Unsubscribe': `<${unsubscribeUrl}>, <mailto:${process.env.GMAIL_USER}?subject=unsubscribe>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      'X-Entity-Ref-ID': postSlug,
    },
  })
}

export async function sendWelcomeEmail({ to, name }: { to: string; name?: string }) {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'GrowMoneyGuide'
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  const unsubscribeUrl = `${siteUrl}/subscription?unsubscribe=true&email=${encodeURIComponent(to)}`

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0"/></head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg,#0f172a 0%,#1e3a5f 100%);padding:32px 40px;">
              <h1 style="margin:0;color:#10b981;font-size:24px;font-weight:800;">${siteName}</h1>
              <p style="margin:4px 0 0;color:#94a3b8;font-size:13px;">Your trusted finance intelligence</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px;">
              <h2 style="margin:0 0 16px;color:#0f172a;font-size:22px;">Welcome${name ? `, ${name}` : ''}! 🎉</h2>
              <p style="color:#475569;font-size:15px;line-height:1.7;margin:0 0 20px;">You've successfully subscribed to ${siteName}. You'll now receive notifications whenever we publish a new article on stocks, personal finance, crypto, and more.</p>
              <a href="${siteUrl}/blogs" style="display:inline-block;background:#10b981;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:700;font-size:15px;">Explore Articles →</a>
            </td>
          </tr>
          <tr>
            <td style="background:#f8fafc;padding:20px 40px;border-top:1px solid #e2e8f0;">
              <p style="margin:0;color:#94a3b8;font-size:12px;">
                <a href="${unsubscribeUrl}" style="color:#10b981;text-decoration:none;">Unsubscribe</a> ·
                <a href="${siteUrl}" style="color:#10b981;text-decoration:none;">Visit Website</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `

  const text = `Welcome${name ? `, ${name}` : ''}!\n\nYou've successfully subscribed to ${siteName}. You'll now receive notifications whenever we publish a new article.\n\nExplore articles: ${siteUrl}/blogs\n\n---\nUnsubscribe: ${unsubscribeUrl}`

  return transporter.sendMail({
    from: `"${siteName}" <${process.env.GMAIL_USER}>`,
    replyTo: process.env.GMAIL_USER,
    to,
    subject: `Welcome to ${siteName}! 🎉`,
    html,
    text,
    headers: {
      'List-Unsubscribe': `<${unsubscribeUrl}>, <mailto:${process.env.GMAIL_USER}?subject=unsubscribe>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  })
}
