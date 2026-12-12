"use client"

import { useEffect, useState } from "react"
import styles from "./java-reader.module.css"

export default function LessonCompletion({ lessonId }: { lessonId: string }) {
  const storageKey = `deepprep:lesson-complete:${lessonId}`
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    try {
      setCompleted(localStorage.getItem(storageKey) === "true")
    } catch {
      // The checkbox still works for this visit when browser storage is unavailable.
    }
  }, [storageKey])

  function updateCompletion(checked: boolean) {
    setCompleted(checked)
    try {
      if (checked) localStorage.setItem(storageKey, "true")
      else localStorage.removeItem(storageKey)
    } catch {
      // The checkbox still reflects the current selection.
    }
  }

  return (
    <label className={styles.completion}>
      <input
        type="checkbox"
        checked={completed}
        onChange={event => updateCompletion(event.currentTarget.checked)}
      />
      Mark as complete
    </label>
  )
}
