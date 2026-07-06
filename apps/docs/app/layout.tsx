import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PortaKit Docs',
  description: 'Build portable applications for web and AI.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
