"use client"

import { createContext, useContext, useEffect, useState } from "react"
import type { ReactNode } from "react"
import styles from "./java-reader.module.css"

const storagePrefix = "deepprep:lesson-complete:"

type LessonProgress = {
  completed: ReadonlySet<string> | null
  total: number
  updateCompletion: (lessonId: string, checked: boolean) => void
}

const LessonProgressContext = createContext<LessonProgress | null>(null)

export function useLessonProgress() {
  const progress = useContext(LessonProgressContext)
  if (!progress) throw new Error("Lesson progress requires a LessonProgressProvider")
  return progress
}

export function LessonProgressProvider({ lessonIds, children }: {
  lessonIds: readonly string[]
  children: ReactNode
}) {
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

export function progressText(ids: readonly string[], completed: ReadonlySet<string> | null) {
  const count = ids.filter(id => completed?.has(id)).length
  if (!count) return ""
  return count === ids.length ? "✓" : count + "/" + ids.length
}

export function ProgressMark({ ids, fallback = "" }: { ids: readonly string[]; fallback?: string }) {
  const { completed } = useLessonProgress()
  const text = progressText(ids, completed)
  if (!text) return <span aria-hidden="true">{fallback}</span>
  const done = text === "✓"
  return <span role="img" aria-label={done ? "Completed" : text + " lessons completed"}
    className={done ? styles.done : styles.partial}>{text}</span>
}

export function CourseProgress() {
  const { completed, total } = useLessonProgress()
  const count = completed?.size ?? 0
  const percentage = total > 0 ? Math.floor(count * 1000 / total) / 10 : 0

  return <div className={styles.progress}>
    <div className={styles.progressLabel}>
      <strong>{total > 0 && count === total ? "✓ Course complete" : "Course progress"}</strong>
      <span role="status">{count > 0 && count < total && <b className={styles.tally} aria-hidden="true">✓ </b>}{count} of {total} lessons complete · {percentage}%</span>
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
    {completed?.has(lessonId) ? "Completed" : "Mark as complete"}
  </label>
}
