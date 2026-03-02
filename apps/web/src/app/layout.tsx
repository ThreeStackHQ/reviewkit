import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'ReviewKit',
    template: '%s | ReviewKit',
  },
  description: 'Smart review routing for your SaaS — turn happy customers into public reviews.',
  keywords: ['review management', 'NPS', 'customer reviews', 'G2', 'Capterra', 'SaaS'],
  openGraph: {
    title: 'ReviewKit',
    description: 'Smart review routing for your SaaS',
    url: 'https://reviewkit.threestack.io',
    siteName: 'ReviewKit',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ReviewKit',
    description: 'Smart review routing for your SaaS',
  },
  metadataBase: new URL('https://reviewkit.threestack.io'),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
