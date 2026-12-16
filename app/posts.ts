import fs from "node:fs"
import path from "node:path"
import { cover, route } from "./catalog"

export function articlesFor(course: string) {
  const directory = path.join(process.cwd(), "content", course)
  if (!fs.existsSync(directory)) return []
  return fs.readdirSync(directory).filter(name => /^[a-z0-9-]+\.md$/.test(name)).sort().map(name => {
    const slug = name.slice(0, -3)
    const file = fs.readFileSync(path.join(directory, name), "utf8").trim().replace(/\r\n/g, "\n")
    const [heading, ...rest] = file.split("\n")
    if (!/^# \S/.test(heading)) throw Error("Missing article title in " + name)
    const body = rest.join("\n").trim()
    const summary = body.split("\n\n")[0].replace(/[*_#]/g,"").replace(/\x60/g,"")
    const custom = course + "/" + slug + ".webp"
    const image = fs.existsSync(path.join(process.cwd(),"public/covers",custom)) ? cover(course + "/" + slug) : cover(course)
    return { slug, title: heading.slice(2), body, image, href: route(course) + slug + "/",
      summary: summary.length > 150 ? summary.slice(0,147) + "…" : summary,
      minutes: Math.max(1, Math.ceil(body.split(/\s+/).length / 220)) }
  })
}
