import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { ThemeProvider } from '@/components/ThemeProvider'

export const metadata: Metadata = {
  title: {
    default: 'FinanceInsight — Smart Money, Smarter Decisions',
    template: '%s | FinanceInsight',
  },
  description: 'In-depth analysis on stock markets, personal finance, crypto, and the economy.',
  keywords: ['finance', 'stock market', 'investing', 'crypto', 'personal finance'],
  openGraph: { siteName: 'FinanceInsight', type: 'website' },
}

// Inline script prevents flash-of-wrong-theme before React hydrates
const themeScript = `
(function(){
  try {
    var t = localStorage.getItem('fi-theme');
    if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    if (t === 'dark') document.documentElement.classList.add('dark');
  } catch(e) {
    document.documentElement.classList.add('dark');
  }
})();
`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-themed-base text-primary min-h-screen flex flex-col antialiased overflow-x-safe">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  )
}
