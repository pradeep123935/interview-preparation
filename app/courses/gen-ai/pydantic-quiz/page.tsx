import Link from "next/link"
import ChapterQuiz from "../../chapter-quiz"
import { CourseProgress } from "../../lesson-completion"
import reader from "../../java-reader.module.css"
import styles from "../lesson.module.css"
import { pydanticQuiz } from "../pydantic-quiz"

export const metadata = { title: "Pydantic interview quiz | DeepPrep" }

export default function PydanticQuizPage() {
  return <main className={reader.shell}>
    <div className={reader.toolbar}>
      <Link href="/courses/gen-ai/#pydantic">← Pydantic lessons</Link>
      <CourseProgress />
    </div>
    <div className={styles.reader}>
      <h1>Pydantic interview quiz</h1>
      <p>Check your understanding of validation, serialization, and structured responses.</p>
      <div className={reader.quizGrid}><ChapterQuiz quizId="gen-ai-pydantic" items={pydanticQuiz} /></div>
    </div>
  </main>
}
