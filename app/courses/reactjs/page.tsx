import { notes } from "./notes"
import styles from "../../home.module.css"

export const metadata = { title: "ReactJS | DeepPrep" }

export default function ReactCourse() {
  return (
    <main className={styles.course}>
      <div className={styles.status}><span aria-hidden="true" />Currently learning</div>
      <h1>ReactJS</h1>
      <section aria-labelledby="notes-heading">
        <h2 id="notes-heading">Learning notes</h2>
        {notes.length === 0 ? (
          <p className={styles.empty}>No notes yet.</p>
        ) : notes.map(({ title, body }) => (
          <details key={title} className={styles.note}>
            <summary>{title}</summary>
            <p>{body}</p>
          </details>
        ))}
      </section>
    </main>
  )
}
