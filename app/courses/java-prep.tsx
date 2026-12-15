import ThreadingLesson from "./threading-lesson"
import { javaLessonIds, topicIds } from "./java-lesson-ids"
import Link from "next/link"
import ChapterQuiz from "./chapter-quiz"
import Introduction from "./introduction"
import Walkthrough from "./walkthrough"
import ConceptExample from "./concept-example"
import LessonCompletion, { CourseProgress, LessonProgressProvider, ProgressMark } from "./lesson-completion"
import { coreLessons } from "./core-java-lessons"
import { advancedTopicStart, javaSections } from "./java-quiz-bank"
import TopicPicker, { ConceptList } from "./topic-picker"
import { javaTopicPath } from "./java-paths"
import { ReturnToLesson } from "./legacy-navigation"
import styles from "./java-prep.module.css"
import reader from "./java-reader.module.css"

const groups = [
  { label: "Foundations", start: 0, end: 6 },
  { label: "Object-oriented Java", start: 6, end: 12 },
  { label: "Core APIs and concurrency", start: 12, end: 19 },
  { label: "Platform and modern Java", start: 19, end: advancedTopicStart },
  { label: "Advanced Java · Performance, Concurrency & JVM", start: advancedTopicStart, end: javaSections.length },
]

type JavaPrepProps = {
  topic?: string
  view?: string
  concept?: string
}

export default function JavaPrep(props: JavaPrepProps) {
  return <LessonProgressProvider lessonIds={javaLessonIds}>
    <JavaCoursePage {...props} />
  </LessonProgressProvider>
}

function JavaCoursePage({ topic, view, concept }: JavaPrepProps) {
  const index = javaSections.findIndex((_, position) => String(position + 1) === topic)

  if (index < 0) return <div className={reader.shell}>
    <div className={reader.toolbar}><Link href="/">← All courses</Link></div>
    <section className={reader.hero}>
      <div>
        <h1>Java interview prep</h1>
        <p>Learn one concept, see it in an example, then test how well you can explain it.</p>
        <div className={reader.heroActions}>
          <Link className="linkButton" href={javaTopicPath(1)}>Start learning →</Link>
        </div>
      </div>
    </section>
    <section className={reader.catalog} aria-labelledby="outline">
      <header className={reader.catalogHeader}><h2 id="outline">Course outline</h2><p>{javaSections.length} topics · {javaSections.flatMap(entry => entry.quizzes).reduce((count, quiz) => count + quiz.items.length, 0)} quiz questions</p></header>
      <div className={reader.catalogProgress}><CourseProgress /></div>
      <div className={reader.groups}>
        {groups.map((group, groupIndex) => <details key={group.label} open={groupIndex === 0}>
          <summary><h3>{group.label}</h3><small><ProgressMark ids={topicIds.slice(group.start, group.end).flat()} /> {group.end - group.start} topics</small></summary>
          <ul>{javaSections.slice(group.start, group.end).map(({ chapter }, offset) =>
            <li key={chapter.title}><Link href={javaTopicPath(group.start + offset + 1)}>{chapter.title}<ProgressMark ids={topicIds[group.start + offset]} fallback="→" /></Link></li>
          )}</ul>
        </details>)}
      </div>
    </section>
  </div>

  const { chapter, quizzes } = javaSections[index]
  const core = coreLessons[index + 1]
  const sections = core?.sections ?? chapter.sections ?? []
  const concepts = index === 0 ? chapter.topics : sections.map(section => section.title)
  const current = Math.max(0, concepts.findIndex((_, position) => String(position + 1) === concept))
  const section = sections[current]
  const activeView = view === "quiz" ? "quiz" : "lesson"
  const threading = chapter.title === "Multithreading"
  const threadingLesson = threading && activeView === "lesson"
  const lessonUrl = (position: number) => javaTopicPath(index + 1, position + 1)
  const quizUrl = javaTopicPath(index + 1, "quiz") + "?concept=" + (current + 1)
  const last = current === concepts.length - 1
  const nextTopic = index + 1 < javaSections.length ? javaTopicPath(index + 2) : "/courses/java/"

  return <div className={reader.shell}>
    <div className={reader.toolbar}>
      <Link href="/courses/java/">← Course outline</Link>
      <CourseProgress />
    </div>
    <div className={reader.reader}>
      <aside className={reader.navigator}>
        <TopicPicker ids={topicIds} current={index + 1} titles={javaSections.map(({ chapter }) => chapter.title)} />
        <ConceptList current={current}>
          {concepts.map((title, position) =>
            <Link key={title} href={lessonUrl(position)} aria-current={activeView === "lesson" && position === current ? "page" : undefined}>
              <span className={reader.index}><ProgressMark ids={[lessonUrl(position)]} fallback={String(position + 1)} /></span>{title}
            </Link>
          )}
        </ConceptList>
      </aside>
      <section className={reader.content} id={`topic-${index + 1}`} aria-labelledby="topic-title">
        <p className={reader.topicIndex}>Topic {index + 1} of {javaSections.length}{threadingLesson && " · Multithreading"}</p>
        <h1 id="topic-title">{threadingLesson ? section.title : chapter.title}</h1>
        <nav className={reader.tabs} aria-label="Topic content">
          {activeView === "quiz" ? <ReturnToLesson key={index} topic={index + 1} count={concepts.length} />
            : <Link href={lessonUrl(current)} aria-current="page">Learn</Link>}
          {threadingLesson && <a href="#concept-check">Practice</a>}
          <Link href={quizUrl} aria-current={activeView === "quiz" ? "page" : undefined}>{threading ? "Chapter quiz" : quizzes.length > 1 ? "Quizzes" : "Quiz"}</Link>
        </nav>
        {activeView === "quiz" ? <div className={reader.quizGrid}>
          {quizzes.map(quiz => <section className={reader.quizCard} key={quiz.id}>
            {quizzes.length > 1 && <h2>{quiz.title}</h2>}
            <ChapterQuiz quizId={quiz.id} items={quiz.items} />
          </section>)}
          <Link className={reader.back} href={nextTopic}>{index + 1 < javaSections.length ? "Next topic →" : "Back to course outline"}</Link>
        </div> : <>
          <article className={reader.lesson} key={index + ":" + current}>
            <p className={reader.conceptIndex}>Concept {current + 1} of {concepts.length}</p>
            {index === 0 ? <Introduction concept={current} /> : <>
              {!threading && <h2>{section.title}</h2>}
              <p>{section.body}</p>
              <ConceptExample>{section.example}</ConceptExample>
              <Walkthrough topic={index + 1} title={section.title} />
              {threading && <ThreadingLesson key={section.title} title={section.title} />}
              {!threading && current === 0 && <details className={reader.code}>
                <summary>{chapter.exampleTitle ?? "Show code example"}</summary>
                {chapter.diagram && <ol className={styles.flow} aria-label="Concept flow">
                  {chapter.diagram.map(step => <li key={step}>{step}</li>)}
                </ol>}
                <pre><code>{chapter.snippet}</code></pre>
              </details>}
            </>}
            {last && core && !threading && <section className={reader.exercise}>
              <h2>Interview check</h2><p>{core.exercise.prompt}</p>
              <details><summary>Reveal the reasoning</summary><p>{core.exercise.answer}</p></details>
            </section>}
          </article>
          <LessonCompletion key={lessonUrl(current)} lessonId={lessonUrl(current)} />
          <nav className={reader.lessonNav} aria-label="Lesson sequence">
            {current > 0 ? <Link className={reader.back} href={lessonUrl(current - 1)}>← Previous concept</Link> : <span aria-hidden="true" />}
            <Link className="linkButton" href={last ? quizUrl : lessonUrl(current + 1)}>{last ? (threading ? "Take the chapter quiz →" : "Take the quiz →") : "Next concept →"}</Link>
          </nav>
        </>}
      </section>
    </div>
  </div>
}
