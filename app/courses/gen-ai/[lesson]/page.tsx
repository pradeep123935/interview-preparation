import Link from "next/link"
import { notFound } from "next/navigation"
import LessonCompletion, { CourseProgress } from "../../lesson-completion"
import reader from "../../java-reader.module.css"
import { genAiLessonPath, genAiLessons } from "../content"
import styles from "../lesson.module.css"

export const dynamicParams = false

export function generateStaticParams() {
  return genAiLessons.map(({ slug }) => ({ lesson: slug }))
}

type Props = { params: Promise<{ lesson: string }> }

export async function generateMetadata({ params }: Props) {
  const { lesson } = await params
  const item = genAiLessons.find(({ slug }) => slug === lesson)
  if (!item) notFound()
  return { title: `${item.title} | DeepPrep` }
}

export default async function GenAiLessonPage({ params }: Props) {
  const { lesson } = await params
  const index = genAiLessons.findIndex(({ slug }) => slug === lesson)
  if (index === -1) notFound()

  const { slug, title, summary, comparison, example, install, requirements, code, result, question, answer, sources } = genAiLessons[index]
  const previous = genAiLessons[index - 1]
  const next = genAiLessons[index + 1]
  const lastPydantic = slug === "pydantic-structured-output"

  return <main className={reader.shell}>
    <div className={reader.toolbar}>
      <Link href="/courses/gen-ai/">← Course outline</Link>
      <CourseProgress />
    </div>
    <div className={styles.reader}>
      <p className={reader.conceptIndex}>Lesson {index + 1} of {genAiLessons.length}</p>
      <h1>{title}</h1>
      <p>{summary}</p>
      {comparison && <section aria-labelledby="comparison">
        <h2 id="comparison">At a glance</h2>
        <div className={styles.tableScroll} role="region" aria-labelledby="comparison" tabIndex={0}>
          <table className={styles.comparison} aria-labelledby="comparison">
            <thead><tr><th scope="col">Approach</th><th scope="col">Runtime behavior</th><th scope="col">When to use it</th></tr></thead>
            <tbody>
              {comparison.map(({ approach, runtime, use }) => <tr key={approach}>
                <th scope="row">{approach}</th><td>{runtime}</td><td>{use}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </section>}
      <section aria-labelledby="worked-example">
        <h2 id="worked-example">Worked example</h2>
        <p>{example}</p>
        {code && <>
          <p className={styles.setup}>Python 3.11+ · Install with <code>{install ?? "python -m pip install pydantic==2.14.4"}</code></p>
          {requirements && <p className={styles.setup}>{requirements}</p>}
          <pre tabIndex={0} aria-label="Python example"><code>{code}</code></pre>
          <p>{result}</p>
        </>}
      </section>
      <section aria-labelledby="interview-check">
        <h2 id="interview-check">Interview check</h2>
        <p>{question}</p>
        <details className={reader.exercise}><summary>Reveal the answer</summary><p>{answer}</p></details>
      </section>
      <section aria-labelledby="references">
        <h2 id="references">Official references</h2>
        <ul>{sources.map(({ url, label }) => <li key={url}><a href={url}>{label}</a></li>)}</ul>
      </section>
      <LessonCompletion lessonId={genAiLessonPath(slug)} />
      <nav className={reader.lessonNav} aria-label="Lesson sequence">
        {previous ? <Link className={reader.back} href={genAiLessonPath(previous.slug)}>← Previous lesson</Link> : <span />}
        {lastPydantic && <Link className={reader.back} href="/courses/gen-ai/pydantic-quiz/">Pydantic quiz</Link>}
        <Link className="linkButton" href={next ? genAiLessonPath(next.slug) : "/courses/gen-ai/"}>
          {next ? "Next lesson →" : "Back to course outline"}
        </Link>
      </nav>
    </div>
  </main>
}
