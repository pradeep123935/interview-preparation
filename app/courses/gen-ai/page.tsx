import Link from "next/link"
import { CourseProgress } from "../lesson-completion"
import reader from "../java-reader.module.css"
import { genAiLessonPath, genAiLessons, genAiModules } from "./content"

export const metadata = { title: "Generative AI interview prep | DeepPrep" }

export default function GenAiOverview() {
  return <main className={reader.shell}>
    <div className={reader.toolbar}><Link href="/">← All courses</Link></div>
    <section className={reader.hero}>
      <h1>Generative AI interview prep</h1>
      <p>Learn to explain LLM applications, validate structured output with Pydantic, and evaluate production behavior.</p>
      <div className={reader.heroActions}>
        <Link className="linkButton" href={genAiLessonPath(genAiLessons[0].slug)}>Start learning →</Link>
        <Link className="linkButton" href="#pydantic">Jump to Pydantic ↓</Link>
      </div>
    </section>
    <section className={reader.catalog} aria-labelledby="gen-ai-outline">
      <header className={reader.catalogHeader}>
        <h2 id="gen-ai-outline">Course outline</h2>
        <p>{genAiLessons.length} lessons</p>
      </header>
      <div className={reader.catalogProgress}><CourseProgress /></div>
      <div className={reader.groups}>
        {genAiModules.map(({ title, description, lessons }) => {
          const isPydantic = lessons[0].slug === "pydantic-models"
          return <details key={title} id={isPydantic ? "pydantic" : undefined} open>
            <summary><h3>{title}</h3><small>{lessons.length} lessons</small></summary>
            {isPydantic ? <Link className={`linkButton ${reader.moduleIntro}`} href={genAiLessonPath(lessons[0].slug)}>
              {description}<span aria-hidden="true">→</span>
            </Link> : <p>{description}</p>}
            <ul>
              {lessons.map(({ title: lesson, slug }) => <li key={slug}>
                <Link href={genAiLessonPath(slug)}>{lesson}<span aria-hidden="true">→</span></Link>
              </li>)}
              {isPydantic && <li><Link href="/courses/gen-ai/pydantic-quiz/">Pydantic interview quiz<span aria-hidden="true">→</span></Link></li>}
            </ul>
          </details>
        })}
      </div>
    </section>
  </main>
}
