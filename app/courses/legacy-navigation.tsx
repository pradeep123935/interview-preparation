"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { javaTopicPath } from "./java-paths"

export function LegacyJavaQuery({ conceptCounts }: { conceptCounts: number[] }) {
  const router = useRouter()
  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    if (query.get("mode") === "quick") {
      router.replace("/courses/java/revision/")
      return
    }
    const topic = Number(query.get("topic"))
    const count = conceptCounts[topic - 1]
    if (!Number.isInteger(topic) || !count) return
    const requested = Number(query.get("concept"))
    const concept = Number.isInteger(requested) && requested >= 1 && requested <= count ? requested : 1
    const path = query.get("view") === "quiz"
      ? javaTopicPath(topic, "quiz") + "?concept=" + concept
      : javaTopicPath(topic, concept)
    router.replace(path)
  }, [conceptCounts, router])
  return null
}

export function LegacyChapterLink({ topic }: { topic: string }) {
  const router = useRouter()
  const path = javaTopicPath(topic)
  useEffect(() => { router.replace(path) }, [path, router])
  return <Link className="linkButton" href={path}>Open Java lesson →</Link>
}

export function ReturnToLesson({ topic, count }: { topic: number; count: number }) {
  const [concept, setConcept] = useState(1)
  useEffect(() => {
    const value = Number(new URLSearchParams(window.location.search).get("concept"))
    setConcept(Number.isInteger(value) && value >= 1 && value <= count ? value : 1)
  }, [topic, count])
  return <Link href={javaTopicPath(topic, concept)}>Learn</Link>
}
