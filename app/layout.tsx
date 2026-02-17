import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ONIONVERSE FC - Wrestling League',
  description: 'Create fighters and compete in the ultimate wrestling league',
  generator: 'Next.js',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>{children}</body>
    </html>
  )
}
