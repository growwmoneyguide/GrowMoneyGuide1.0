# FinanceInsight — Finance Blog Platform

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
  NEXT_PUBLIC_SITE_NAME=FinanceInsight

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
3. Write title, excerpt, and content (HTML supported)
4. Upload cover image or paste a URL
5. Insert inline images with the Insert Image button
6. Set category and tags
7. Click Publish to make it live
8. On the dashboard, click the send (paper plane) icon to email all subscribers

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
