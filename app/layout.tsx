import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = { title: 'Movie Insights', description: 'AI-powered movie review analysis' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}
