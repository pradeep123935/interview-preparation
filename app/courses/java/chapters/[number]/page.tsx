import { javaSections } from "../../../java-quiz-bank"
import { LegacyChapterLink } from "../../../legacy-navigation"

export const dynamicParams = false

export function generateStaticParams() {
  return javaSections.map((_, index) => ({ number: String(index + 1) }))
}

export default async function LegacyChapterPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params
  return <main className="hero"><LegacyChapterLink topic={number} /></main>
}
