import { springIds } from "./courses/spring-boot/content"
import Link from "next/link"
import { javaLessonIds } from "./courses/java-lesson-ids"
import { LessonProgressProvider, CourseProgress } from "./courses/lesson-completion"
import { genAiLessonIds, genAiLessons } from "./courses/gen-ai/content"
import { javaSections } from "./courses/java-quiz-bank"
import { LegacyJavaQuery } from "./courses/legacy-navigation"
import styles from "./home.module.css"

export default function Home() {
  return (
    <main className={styles.catalog}>
      <LegacyJavaQuery conceptCounts={javaSections.map(({ chapter }) => chapter.topics.length)} />
      <h1>Courses</h1>
      <div className={styles.courses}>
        <Link className={styles.course} href="/courses/java/" aria-labelledby="java-course-title" aria-describedby="java-progress">
          <h2 id="java-course-title">Java</h2>
          <p>Prepare for Java interviews with worked examples and interactive quizzes, from core Java to modern language features, concurrency, and JVM performance.</p>
          <div id="java-progress">
            <LessonProgressProvider lessonIds={javaLessonIds}><CourseProgress /></LessonProgressProvider>
          </div>
          <div className={styles.details}>
            <span>{javaSections.length} topics</span>
            <span className="linkButton">Open course <span aria-hidden="true">&nbsp;→</span></span>
          </div>
        </Link>
        <Link className={styles.course} href="/courses/spring-boot/" aria-labelledby="spring-title" aria-describedby="spring-progress">
          <h2 id="spring-title">Spring Boot</h2>
          <p>Module 1 · Spring Core and Boot internals. Follow an order from plain Java to a reusable auto-configuration and practice explaining each decision.</p>
          <div id="spring-progress">
            <LessonProgressProvider lessonIds={springIds}><CourseProgress /></LessonProgressProvider>
          </div>
          <div className={styles.details}>
            <span>{springIds.length} lessons</span>
            <span className="linkButton">Open course →</span>
          </div>
        </Link>
        <Link className={styles.course} href="/courses/gen-ai/" aria-labelledby="gen-ai-course-title" aria-describedby="gen-ai-progress">
          <h2 id="gen-ai-course-title">Generative AI</h2>
          <p>Prepare for interviews on LLMs, Pydantic, LangChain, and LangGraph. Build agents and retrieval-augmented generation pipelines with Python examples.</p>
          <div id="gen-ai-progress">
            <LessonProgressProvider lessonIds={genAiLessonIds}><CourseProgress /></LessonProgressProvider>
          </div>
          <div className={styles.details}>
            <span>{genAiLessons.length} lessons</span>
            <span className="linkButton">Open course <span aria-hidden="true">&nbsp;→</span></span>
          </div>
        </Link>
      </div>
    </main>
  )
}
