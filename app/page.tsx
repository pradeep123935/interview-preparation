import Link from "next/link"
import { javaSections } from "./courses/java-quiz-bank"
import { LegacyJavaQuery } from "./courses/legacy-navigation"
import styles from "./home.module.css"

export default function Home() {
  return (
    <main className={styles.catalog}>
      <LegacyJavaQuery conceptCounts={javaSections.map(({ chapter }) => chapter.topics.length)} />
      <h1>Courses</h1>
      <Link className={styles.course} href="/courses/java/" aria-labelledby="java-course-title">
        <h2 id="java-course-title">Java</h2>
        <p>Prepare for Java interviews with worked examples and interactive quizzes, from core Java to modern language features, concurrency, and JVM performance.</p>
        <div className={styles.details}>
          <span>{javaSections.length} topics</span>
          <span className="linkButton">Open course <span aria-hidden="true">&nbsp;→</span></span>
        </div>
      </Link>
    </main>
  )
}
