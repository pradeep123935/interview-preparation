import Link from "next/link"
import { notFound } from "next/navigation"
import { courses, route, stats } from "../../catalog"
import { articlesFor } from "../../posts"
import { BannerArt } from "../../banner-art"
import { CourseVisit, ReadingProgress } from "../../controls"
import { Markdown } from "../../markdown"

export const dynamicParams = false

export function generateStaticParams() {
  return courses.flatMap(({slug}) => [
    {parts: [slug]}, ...articlesFor(slug).map(post => ({parts: [slug, post.slug]}))
  ])
}

type Props = {params: Promise<{parts: string[]}>}

function resolve(parts: string[]) {
  const course = courses.find(c => c.slug === parts[0])
  if (!course || parts.length > 2) notFound()
  const posts = articlesFor(course.slug)
  const index = posts.findIndex(p => p.slug === parts[1])
  if (parts.length === 2 && index === -1) notFound()
  return {course, posts, index}
}

export async function generateMetadata({params}: Props) {
  const {course, posts, index} = resolve((await params).parts)
  return {title: [posts[index]?.title, course.title, "DeepPrep"].filter(Boolean).join(" | ")}
}

export default async function CoursePage({params}: Props) {
  const {course, posts, index} = resolve((await params).parts)
  const post = posts[index]
  if (post) return <main className="reader">
    <CourseVisit slug={course.slug} />
    <ReadingProgress />
    <Link className="back" href={route(course.slug)}>← {course.title}</Link>
    <div className="kicker">Article {index + 1} of {posts.length}</div>
    <h1>{post.title}</h1>
    <p>{post.minutes} min read</p>
    <img className="lead" src={post.image} alt="" />
    <article><Markdown body={post.body} /></article>
    <nav className="sequence" aria-label="Article navigation">
      {index > 0 && <Link href={posts[index-1].href}>← {posts[index-1].title}</Link>}
      {posts[index+1] ? <Link href={posts[index+1].href}>{posts[index+1].title} →</Link> : <Link href={route(course.slug)}>All articles →</Link>}
    </nav>
  </main>
  return <main className="course">
    <CourseVisit slug={course.slug} />
    <nav className="crumb"><Link href="/">Courses</Link> / {course.title}</nav>
    <section className="banner">
      <BannerArt slug={course.slug} />
      <div><h1>{course.title}</h1>
      <p>{stats({count:posts.length, minutes:posts.reduce((n,p)=>n+p.minutes,0)})}</p></div>
    </section>
    <h2>Course articles</h2>
    {posts.map((p,i) => <Link className="post" href={p.href} key={p.slug}>
      <img src={p.image} alt="" />
      <div><small>{String(i+1).padStart(2,"0")} · {p.minutes} min read</small><h3>{p.title}</h3><p>{p.summary}</p></div>
    </Link>)}
    {!posts.length && <p className="empty">No articles published yet.</p>}
  </main>
}
