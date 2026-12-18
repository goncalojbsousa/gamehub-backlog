import { Metadata } from 'next'

export default function GameLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}


/** PC/console pages (IGDB data) left the product on 17/12/2026: old links open, search engines skip them. */
export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: true } }
}