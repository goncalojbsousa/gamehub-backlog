import { Metadata } from 'next'

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}


/** Profiles and settings belong to players (many are children): kept out of search engines. */
export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: true } }
}