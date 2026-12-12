"use client"

import { createContext, useContext, useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"
import { javaTopicPath } from "./java-paths"
import styles from "./java-reader.module.css"

const storagePrefix = "deepprep:lesson-complete:"

type LessonProgress = {
  completed: ReadonlySet<string> | null
  total: number
  updateCompletion: (lessonId: string, checked: boolean) => void
}

const LessonProgressContext = createContext<LessonProgress | null>(null)

function useLessonProgress() {
  const progress = useContext(LessonProgressContext)
  if (!progress) throw new Error("Lesson progress requires a LessonProgressProvider")
  return progress
}

export function LessonProgressProvider({ lessonCounts, children }: {
  lessonCounts: number[]
  children: ReactNode
}) {
  const lessonIds = useMemo(() => lessonCounts.flatMap((count, topic) =>
    Array.from({ length: count }, (_, lesson) => javaTopicPath(topic + 1, lesson + 1))
  ), [lessonCounts])
  const [completed, setCompleted] = useState<ReadonlySet<string> | null>(null)

  useEffect(() => {
    function readProgress() {
      try {
        const saved = lessonIds.filter(id => localStorage.getItem(storagePrefix + id) === "true")
        setCompleted(new Set(saved))
      } catch {
        setCompleted(previous => previous ?? new Set())
      }
    }

    function syncProgress(event: StorageEvent) {
      if (event.key === null || event.key.startsWith(storagePrefix)) readProgress()
    }

    readProgress()
    window.addEventListener("storage", syncProgress)
    return () => window.removeEventListener("storage", syncProgress)
  }, [lessonIds])

  function updateCompletion(lessonId: string, checked: boolean) {
    setCompleted(previous => {
      const next = new Set(previous)
      if (checked) next.add(lessonId)
      else next.delete(lessonId)
      return next
    })

    try {
      const key = storagePrefix + lessonId
      if (checked) localStorage.setItem(key, "true")
      else localStorage.removeItem(key)
    } catch {
      // Course progress still updates in memory if browser storage is unavailable.
    }
  }

  return <LessonProgressContext.Provider value={{ completed, total: lessonIds.length, updateCompletion }}>
    {children}
  </LessonProgressContext.Provider>
}

export function CourseProgress() {
  const { completed, total } = useLessonProgress()
  const count = completed?.size ?? 0
  const percentage = total > 0 ? Math.floor(count * 1000 / total) / 10 : 0

  return <div className={styles.progress}>
    <div className={styles.progressLabel}>
      <strong>Course progress</strong>
      <span role="status">{count} of {total} lessons complete · {percentage}%</span>
    </div>
    <progress className={styles.progressBar} aria-label="Course progress" max={total} value={count} />
  </div>
}

export default function LessonCompletion({ lessonId }: { lessonId: string }) {
  const { completed, updateCompletion } = useLessonProgress()

  return <label className={styles.completion}>
    <input
      type="checkbox"
      checked={completed?.has(lessonId) ?? false}
      disabled={completed === null}
      onChange={event => updateCompletion(lessonId, event.currentTarget.checked)}
    />
    Mark as complete
  </label>
}
