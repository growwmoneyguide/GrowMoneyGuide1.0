import nodemailer from 'nodemailer'

export const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
})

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
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'FinanceInsight'
  const postUrl = `${siteUrl}/blog/${postSlug}`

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
                You're receiving this because you subscribed to ${siteName}.<br/>
                <a href="${siteUrl}/subscription?unsubscribe=true&email=${encodeURIComponent(to)}" style="color:#10b981;text-decoration:none;">Unsubscribe</a> · 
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

  return transporter.sendMail({
    from: `"${siteName}" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
  })
}

export async function sendWelcomeEmail({ to, name }: { to: string; name?: string }) {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'FinanceInsight'
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL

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
                <a href="${siteUrl}/subscription?unsubscribe=true&email=${encodeURIComponent(to)}" style="color:#10b981;text-decoration:none;">Unsubscribe</a> · 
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

  return transporter.sendMail({
    from: `"${siteName}" <${process.env.GMAIL_USER}>`,
    to,
    subject: `Welcome to ${siteName}! 🎉`,
    html,
  })
}
