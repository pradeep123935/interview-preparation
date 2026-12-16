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
      <p>Build an order service, explain how Spring wires it and troubleshoot startup failures.</p>
      <div className={reader.heroActions}><Link className="linkButton" href={springIds[0]}>Start with checkout →</Link></div>
    </section>
    <section className={reader.catalog}>
      <header className={reader.catalogHeader}><h2>Course outline</h2><p>{lessons.length} lessons · {lessons.length} practice questions</p></header>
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
