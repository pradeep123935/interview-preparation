"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { progressText, useLessonProgress } from "./lesson-completion"
import { useRouter } from "next/navigation"
import { javaTopicPath } from "./java-paths"
import styles from "./java-reader.module.css"

export default function TopicPicker({ current, titles, ids }: { ids: string[][]; current: number; titles: string[] }) {
  const router = useRouter()
  const { completed } = useLessonProgress()
  return <label className={styles.picker}>
    Java topic
    <select value={current} onChange={event => router.push(javaTopicPath(event.target.value))}>
      {titles.map((title, index) => <option key={title} value={index + 1}>{progressText(ids[index], completed)} {title}</option>)}
    </select>
  </label>
}

export function ConceptList({ children, current }: { children: ReactNode; current: number }) {
  const list = useRef<HTMLElement>(null)
  useEffect(() => {
    const nav = list.current
    const item = nav?.children[current]
    if (!nav || !item) return
    const offset = item.getBoundingClientRect().top - nav.getBoundingClientRect().top
    nav.scrollTop += offset - (nav.clientHeight - item.clientHeight) / 2
  }, [current])
  return <nav ref={list} aria-label="Concepts in this topic" className={styles.concepts}>{children}</nav>
}
