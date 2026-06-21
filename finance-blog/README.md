# GrowMoneyGuide — Finance Blog Platform

A full-stack finance blogging website built with **Next.js 14**, **Supabase**, and **Nodemailer**. Fully free to run.

---

## Features

- Homepage with hero, category grid, latest articles, newsletter CTA
- Blog listing with category filter, search, view counter on every card
- Individual blog posts with cover image, HTML content, view counter, tags, related posts
- Newsletter subscription with welcome email sent automatically
- Contact form that saves to DB and emails you
- Admin dashboard at /admin to create/edit/delete posts, upload images, send newsletter
- View counter auto-increments every time a post is read
- One-click newsletter blast to all subscribers when you publish

---

## Tech Stack (All Free)

- Framework: Next.js 14 (App Router) — free on Vercel
- Database: Supabase PostgreSQL — 500MB free tier
- Storage: Supabase Storage — 1GB free tier
- Email: Gmail SMTP + Nodemailer — free with App Password
- Hosting: Vercel — 100GB bandwidth free

---

## Setup

### 1. Supabase

1. Create a free account at supabase.com
2. Create a new project
3. Go to SQL Editor and run the contents of supabase-schema.sql
4. Copy from Project Settings > API:
   - Project URL -> NEXT_PUBLIC_SUPABASE_URL
   - anon public key -> NEXT_PUBLIC_SUPABASE_ANON_KEY
   - service_role key -> SUPABASE_SERVICE_ROLE_KEY

### 2. Gmail App Password

1. Enable 2-Factor Authentication on your Gmail
2. Go to Google Account > Security > App Passwords
3. Generate a new App Password for "Mail"
4. Use that 16-char password as GMAIL_APP_PASSWORD

### 3. Environment Variables

Copy .env.example to .env.local and fill in all values:

  NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
  SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
  GMAIL_USER=your-email@gmail.com
  GMAIL_APP_PASSWORD=xxxx-xxxx-xxxx-xxxx
  ADMIN_USERNAME=admin
  ADMIN_PASSWORD=your-strong-password
  ADMIN_SECRET=some-random-32-char-string-here
  NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
  NEXT_PUBLIC_SITE_NAME=GrowMoneyGuide

### 4. Run Locally

  npm install
  npm run dev

Open http://localhost:3000
Admin panel: http://localhost:3000/admin

---

## Deploy to Vercel

1. Push this project to a GitHub repository
2. Go to vercel.com and import the repo
3. Add all environment variables in Vercel project settings
4. Deploy!

Set NEXT_PUBLIC_SITE_URL to your actual Vercel domain after first deploy.

---

## Writing Blog Posts

1. Go to /admin and log in
2. Click New Post
3. Write title, excerpt, and content (HTML supported), or import a document — see below
4. Upload cover image or paste a URL
5. Insert inline images with the Insert Image button
6. Set category and tags
7. Click Publish to make it live
8. On the dashboard, click the send (paper plane) icon to email all subscribers

### Importing from Word, PDF, or plain text

Click **Import Word / PDF / Text** in the content editor toolbar to upload a `.docx`, `.pdf`, or `.txt` file. The file's content is converted to HTML and inserted into the editor automatically:

- **.docx** — headings, bold/italic, bullet lists, and paragraph structure are preserved (via the `mammoth` library).
- **.pdf** — text is extracted and wrapped into paragraphs. PDFs don't have reliable structural markup to recover headings/formatting from, so you may want to add `<h2>` tags etc. manually afterward.
- **.txt** — each blank-line-separated block becomes a paragraph; single line breaks within a block become `<br/>`.

Every imported file is passed through a strict schema sanitizer (`lib/contentSchema.ts`) before it reaches the editor. Only tags the site's stylesheet (`.prose-finance` in `app/globals.css`) actually has rules for are kept — headings, paragraphs, lists, bold/italic, links, images, blockquotes, and tables. Anything else (inline styles, `<div>`/`<span>` wrappers, fonts, colors that Word loves to inject) is stripped or unwrapped, so a messy source document can never break your site's design. Script tags, event handler attributes, and `javascript:` links are removed outright as a security measure.

Manually-typed HTML in the editor is **not** forced through this strict allowlist — only a lighter security pass (strips `<script>`, `on*=` handlers, `javascript:` URIs) runs on every save, since power users intentionally write custom HTML and a strict allowlist there would unexpectedly reformat it. The strict schema only applies at the document-import boundary.

---

## Project Structure

  app/
    page.tsx                    Homepage
    blogs/page.tsx              Blog listing
    blog/[slug]/page.tsx        Individual post
    subscription/page.tsx       Newsletter signup
    contact/page.tsx            Contact form
    admin/
      page.tsx                  Admin login
      dashboard/page.tsx        Admin dashboard
      new-post/page.tsx         Create post
      edit/[id]/page.tsx        Edit post
    api/
      auth/route.ts             Admin login/logout
      posts/route.ts            List and create posts
      posts/[id]/route.ts       Get, update, delete post
      views/[slug]/route.ts     Increment view count
      subscribe/route.ts        Subscribe / unsubscribe
      send-newsletter/route.ts  Send newsletter emails
      upload/route.ts           Image upload to Supabase
      contact/route.ts          Contact form handler
  components/
    Navbar.tsx
    Footer.tsx
    BlogCard.tsx                Card with view count
    ViewCounter.tsx             Auto-increments on post open
    NewsletterSignup.tsx
    PostEditor.tsx              Rich post editor with image upload
  lib/
    supabase.ts                 Supabase client
    mailer.ts                   Nodemailer + email templates
    auth.ts                     Admin cookie auth
  types/index.ts
  supabase-schema.sql           Run this in Supabase SQL editor
  .env.example                  Copy to .env.local

---

## Customization

- Site name: change NEXT_PUBLIC_SITE_NAME in .env.local
- Colors: uses Tailwind emerald + slate palette
- Categories: edit CATEGORIES array in app/blogs/page.tsx and components/PostEditor.tsx
- Footer links: edit components/Footer.tsx

---

## Troubleshooting: Emails not sending

1. **Test your config directly.** Log into /admin, then visit `/api/test-email` in your browser. It sends a test email to your own GMAIL_USER and tells you exactly what's wrong if it fails (missing env var, bad App Password, etc).
2. **Check Vercel env vars are actually set.** Vercel → your project → Settings → Environment Variables → confirm GMAIL_USER and GMAIL_APP_PASSWORD are both present, with no extra spaces. If you just added them, redeploy from the Deployments tab.
3. **App Password must have no spaces.** Google shows it as `abcd efgh ijkl mnop` — remove the spaces before pasting: `abcdefghijklmnop`.
4. **2-Factor Authentication must be ON** for the Gmail account, or App Passwords won't exist/work at all.
5. **Check Vercel function logs.** Vercel → your project → Logs (or Deployments → click a deployment → Functions) → look for `[subscribe] Welcome email failed to send:` — the actual error from Gmail will be printed there.

## Viewing subscriber emails

Go to `/admin/subscribers` (also linked from the Dashboard top bar) to see every subscriber, their status (active/unsubscribed), and signup date. Click **Export CSV** to download the full list as a spreadsheet.

---

## Why emails land in spam (and what's already fixed vs. what you can do)

**Already fixed in code** (current files include this automatically):
- `List-Unsubscribe` header — the single biggest spam-score factor for bulk mail. Gmail/Outlook show a native "Unsubscribe" button next to your sender name, which providers treat as a strong signal of a legitimate, well-behaved mailing list.
- Plain-text fallback alongside the HTML version — HTML-only emails are a classic spam signal.
- `Reply-To` header set to your real Gmail address — makes it look less like a no-reply blast.

**Structural limitation — Gmail SMTP itself:**
Sending bulk/templated email through a personal Gmail account (`smtp.gmail.com`) is inherently more likely to be flagged than using a dedicated transactional email service, because:
- Gmail has no SPF/DKIM/DMARC record pointing at your blog's domain — it's authenticated as "a personal Gmail account," not "GrowMoneyGuide.com officially sends mail."
- Personal Gmail accounts have low sending reputation for anything that looks like a newsletter.
- Google actively rate-limits and flags personal accounts that send templated HTML to multiple recipients in a short time.

**What actually fixes this long-term (free options):**
1. **Brevo (formerly Sendinblue)** — free tier includes 300 emails/day and proper SPF/DKIM setup for your own domain. Swap `GMAIL_USER`/`GMAIL_APP_PASSWORD` for Brevo SMTP credentials — `lib/mailer.ts` works with any SMTP provider, just change the `service: 'gmail'` line to `host`/`port` for Brevo.
2. **Resend** — free tier (100 emails/day), built specifically for transactional/newsletter email, very high deliverability out of the box.
3. **Verify your domain** with whichever provider you pick (adds SPF + DKIM DNS records) — this is what actually tells Gmail/Outlook "this domain is allowed to send this mail," and is the #1 factor in inbox vs. spam placement.

**What you can do right now without changing providers:**
- Ask your first few subscribers to manually mark one email as "Not Spam" — this trains Gmail's filter for your sending address.
- Avoid spam-trigger words in subject lines (FREE, GUARANTEED, $$$, ALL CAPS).
- Keep sending volume low and steady rather than blasting many emails at once.

