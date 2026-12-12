import { notFound } from "next/navigation"
import JavaPrep from "../../../java-prep"
import { javaSections } from "../../../java-quiz-bank"

export const dynamicParams = false

export function generateStaticParams() {
  return javaSections.flatMap(({ chapter }, index) => {
    const topic = String(index + 1)
    return [...chapter.topics.map((_, position) => ({ topic, part: String(position + 1) })), { topic, part: "quiz" }]
  })
}

type Props = { params: Promise<{ topic: string; part: string }> }

function resolveTopic(topic: string, part: string) {
  const entry = javaSections.find((_, index) => String(index + 1) === topic)
  if (!entry) notFound()
  const position = entry.chapter.topics.findIndex((_, index) => String(index + 1) === part)
  if (part !== "quiz" && position < 0) notFound()
  return { chapter: entry.chapter, position }
}

export async function generateMetadata({ params }: Props) {
  const { topic, part } = await params
  const { chapter, position } = resolveTopic(topic, part)
  return { title: `${part === "quiz" ? chapter.title + " quiz" : chapter.topics[position]} | DeepPrep` }
}

export default async function TopicPage({ params }: Props) {
  const { topic, part } = await params
  resolveTopic(topic, part)
  return <main><JavaPrep topic={topic} view={part === "quiz" ? "quiz" : undefined} concept={part} /></main>
}
