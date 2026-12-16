import Link from "next/link"
import { notFound } from "next/navigation"
import ChapterQuiz from "../../chapter-quiz"
import LessonCompletion, { CourseProgress } from "../../lesson-completion"
import reader from "../../java-reader.module.css"
import styles from "../spring.module.css"
import { lessons, springIds, root } from "../content"

export const dynamicParams = false
export function generateStaticParams() {
  return lessons.map(({ slug }) => ({ lesson: slug }))
}
type Props = { params: Promise<{ lesson: string }> }
export async function generateMetadata({ params }: Props) {
  const { lesson } = await params
  const item = lessons.find(x => x.slug === lesson)
  if (!item) notFound()
  return { title: item.title + " | Spring Boot · DeepPrep" }
}

const test = `var runner = new ApplicationContextRunner()
    .withConfiguration(AutoConfigurations.of(
        ReceiptAutoConfiguration.class));

// No property, no sender
runner.run(ctx -> assertThat(ctx)
    .doesNotHaveBean(Receipts.class));

var enabled = runner.withPropertyValues(
    "shop.receipts.enabled=true");
enabled.run(ctx -> assertThat(ctx)
    .hasSingleBean(Receipts.class));

Receipts custom = new ConsoleReceipts();
enabled.withBean(Receipts.class, () -> custom)
    .run(ctx -> {
        assertThat(ctx).hasSingleBean(Receipts.class);
        assertThat(ctx.getBean(Receipts.class))
            .isSameAs(custom);
    });`

export default async function SpringLesson({ params }: Props) {
  const { lesson } = await params
  const i = lessons.findIndex(item => item.slug === lesson)
  if (i < 0) notFound()
  const item = lessons[i]
  const last = i === lessons.length - 1
  return <main className={reader.shell}>
    <div className={reader.toolbar}><Link href={root}>← Spring Boot outline</Link><CourseProgress /></div>
    <div className={styles.lesson}>
      <p className={reader.conceptIndex}>Spring Boot · Module 1 · Lesson {i + 1} of {lessons.length}</p>
      <h1>{item.title}</h1>
      <p>{item.idea}</p>
      <details className={styles.contents}>
        <summary>In this lesson</summary>
        <ol>{item.blocks.map((block, n) => block.heading &&
          <li key={n}><a href={"#part-" + n}>{block.heading}</a></li>)}</ol>
        <a href="#review">Key takeaway and practice</a>
      </details>
      {item.blocks.map((block, n) => {
        if (block.ask) return <aside className={styles.pause} key={n}>
          <strong>Pause and predict</strong>
          <p>{block.ask}</p>
          <details><summary>Give me a hint</summary><p>{block.hint}</p></details>
          <details><summary>Walk me through the answer</summary><p>{block.explain}</p></details>
        </aside>
        if (block.heading) return <h2 className={styles.part} id={"part-" + n} key={n}>{block.heading}</h2>
        if (block.code) return <pre key={n} tabIndex={0}><code>{block.code}</code></pre>
        if (block.diagram) return <ol key={n} className={styles.flow} aria-label="Concept diagram">
          {item.flow.map((step, position) => <li key={step}><b>{position + 1}</b>{step}</li>)}
        </ol>
        return <p key={n}>{block.text}</p>
      })}
      {last && <section>
        <h2>Test the library</h2>
        <p>Create this resource inside the library and add the class name on one line.</p>
        <pre tabIndex={0}><code>{"src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports"}</code></pre>
        <pre tabIndex={0}><code>com.acme.receipts.ReceiptAutoConfiguration</code></pre>
        <p>Place the test in com.acme.receipts so it can use ConsoleReceipts. With spring-boot-starter-test available, put these checks inside a JUnit test method. Each assertion checks what the container actually created.</p>
        <pre tabIndex={0}><code>{test}</code></pre>
        <p>For a final check, run a separate consumer with the library on its classpath and no explicit import. Enable the property and confirm that the default sender handles order A17.</p>
      </section>}
      <section id="review" className={styles.recap}>
        <h2>Key takeaway</h2>
        <p>{item.summary}</p>
      </section>
      <section className={reader.exercise}>
        <h2>Practice out loud</h2>
        <p>{item.question}</p>
        <details><summary>Compare your answer</summary><p>{item.answer}</p></details>
      </section>
      <section key={item.slug}>
        <h2>Check your understanding</h2>
        <ChapterQuiz quizId={"spring-1-" + item.slug} items={[item.quiz]} />
      </section>
      <LessonCompletion lessonId={springIds[i]} />
      <nav className={reader.lessonNav} aria-label="Lesson sequence">
        {i > 0 && <Link className={reader.back} href={springIds[i - 1]}>← Previous lesson</Link>}
        <Link className="linkButton" href={last ? root : springIds[i + 1]}>{last ? "Review module →" : "Next · " + lessons[i + 1].title + " →"}</Link>
      </nav>
      <details className={styles.refs}>
        <summary>Official reading</summary>
        <ul>
          <li><a href="https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html">Dependency injection</a></li>
          <li><a href="https://docs.spring.io/spring-boot/reference/using/using-the-springbootapplication-annotation.html">SpringBootApplication</a></li>
          <li><a href="https://docs.spring.io/spring-boot/reference/features/spring-application.html">Startup events</a></li>
          <li><a href="https://docs.spring.io/spring-boot/reference/features/developing-auto-configuration.html">Writing and testing auto-configuration</a></li>
        </ul>
      </details>
    </div>
  </main>
}
