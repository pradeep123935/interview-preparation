import type { ReactNode } from "react"
import { LessonProgressProvider } from "../lesson-completion"
import { springIds } from "./content"

export default function SpringLayout({ children }: { children: ReactNode }) {
  return <LessonProgressProvider lessonIds={springIds}>{children}</LessonProgressProvider>
}
