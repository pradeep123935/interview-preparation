import ChapterQuiz from "./chapter-quiz"
import { javaSource, threadCases } from "./threading-cases"
import styles from "./threading.module.css"

export default function ThreadingLesson({ title }: { title: string }) {
  const item = threadCases[title]
  return <div className={styles.lab}>
    <h3>Predict the result</h3>
    <p>{item.problem}</p>
    <pre tabIndex={0} aria-label={title + " example"}><code>{item.code}</code></pre>
    <details>
      <summary>Show the result and reasoning</summary>
      <p>{item.reason}</p>
    </details>
    <details>
      <summary>Run the full Java 21 example</summary>
      <p>Save the following as <code>Demo.java</code> and run <code>java Demo.java</code> with JDK 21.</p>
      <pre tabIndex={0}><code>{javaSource(item.code)}</code></pre>
    </details>
    <h3>Practice out loud</h3>
    <p>{item.question}</p>
    <details>
      <summary>Compare your answer</summary>
      <p>{item.answer}</p>
    </details>
    <section id="concept-check" className={styles.check}>
      <h3>{title} practice</h3>
      <ChapterQuiz key={title} quizId={"threading-" + title} items={[item.quiz]} />
    </section>
  </div>
}
