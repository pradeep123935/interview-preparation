import { courses } from "./catalog"
import { articlesFor } from "./posts"
import { Catalog } from "./controls"

export const metadata = { title: "Courses | DeepPrep" }

export default function Home() {
  return <Catalog items={courses.map(course => {
    const posts = articlesFor(course.slug)
    return { ...course, count: posts.length, minutes: posts.reduce((sum, p) => sum + p.minutes, 0) }
  })} />
}
