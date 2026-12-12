import type { ReactNode } from "react"
import { LessonProgressProvider } from "../lesson-completion"
import { genAiLessonIds } from "./content"

export default function GenAiLayout({ children }: { children: ReactNode }) {
  return <LessonProgressProvider lessonIds={genAiLessonIds}>{children}</LessonProgressProvider>
}
