import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'
import '@/lib/env' // validate required env vars at startup

export const metadata: Metadata = {
  metadataBase: new URL('https://reviewkit.threestack.io'),
  title: {
    default: 'ReviewKit — Route Reviews, Capture Feedback',
    template: '%s | ReviewKit',
  },
  description:
    'Route happy users (NPS 9+) to G2, Capterra & ProductHunt automatically. Capture private feedback from unhappy users. $9/mo for indie SaaS.',
  openGraph: {
    title: 'ReviewKit — Route Reviews, Capture Feedback',
    description:
      'Route happy users to G2, Capterra & ProductHunt automatically. Capture private feedback from unhappy users. $9/mo.',
    url: 'https://reviewkit.threestack.io',
    siteName: 'ReviewKit',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ReviewKit — Route Reviews, Capture Feedback',
    description: 'Route happy users to G2, Capterra & ProductHunt automatically. $9/mo.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
