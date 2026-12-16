import courseList from "../courses.json"

export const courses = courseList.map(([slug, title, aliases]) => ({ slug, title, aliases }))
export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ""
export const cover = (slug: string) => base + "/covers/" + slug + ".webp"
export const route = (slug: string) => "/courses/" + slug + "/"
export type Summary = { slug: string; title: string; aliases: string; count: number; minutes: number }

export function stats({count, minutes}: Pick<Summary, "count" | "minutes">) {
  return count + (count === 1 ? " article" : " articles") + (minutes ? "  ·  " + minutes + " min read" : "")
}
