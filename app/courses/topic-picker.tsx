"use client"

import { useRouter } from "next/navigation"
import { javaTopicPath } from "./java-paths"
import styles from "./java-reader.module.css"

export default function TopicPicker({ current, titles }: { current: number; titles: string[] }) {
  const router = useRouter()
  return <label className={styles.picker}>
    Java topic
    <select value={current} onChange={event => router.push(javaTopicPath(event.target.value))}>
      {titles.map((title, index) => <option key={title} value={index + 1}>{title}</option>)}
    </select>
  </label>
}
