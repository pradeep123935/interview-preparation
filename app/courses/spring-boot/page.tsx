import Link from "next/link"
import { CourseProgress, ProgressMark } from "../lesson-completion"
import reader from "../java-reader.module.css"
import { groups, lessons, springIds } from "./content"

export const metadata = { title: "Spring Boot · Module 1 | DeepPrep" }

export default function SpringCourse() {
  return <main className={reader.shell}>
    <div className={reader.toolbar}><Link href="/">← All courses</Link></div>
    <section className={reader.hero}>
      <strong>Spring Boot · Module 1</strong>
      <h1>Spring Core and Boot internals</h1>
      <p>Start with a plain Java shop. Switch payment providers, follow a receipt through checkout and see which jobs Spring takes over.</p>
      <div className={reader.heroActions}><Link className="linkButton" href={springIds[0]}>Start with checkout →</Link></div>
    </section>
    <section className={reader.catalog}>
      <header className={reader.catalogHeader}><h2>Course outline</h2><p>{lessons.length} lessons · {lessons.length} practice questions</p></header>
      <p>Start with lesson 1 if Spring is new to you. Run Demo.java and change the payment provider. Pause at each prediction, open a hint if needed, then compare your reasoning with the answer. Later lessons use separate excerpts to explore one change at a time. Each excerpt assumes the relevant Spring libraries and imports. Try answering the interview question before revealing the explanation.</p>
      <div className={reader.catalogProgress}><CourseProgress /></div>
      <div className={reader.groups}>
        {groups.map((label, group) => {
          const start = group * 5
          const ids = springIds.slice(start, start + 5)
          return <details key={label} open>
            <summary><h3>{label}</h3><small><ProgressMark ids={ids} /> {ids.length} lessons</small></summary>
            <ul>{lessons.slice(start, start + 5).map(({ title, slug }, i) =>
              <li key={slug}><Link href={ids[i]}>{start + i + 1}. {title}<ProgressMark ids={[ids[i]]} fallback="→" /></Link></li>
            )}</ul>
          </details>
        })}
      </div>
    </section>
  </main>
}
