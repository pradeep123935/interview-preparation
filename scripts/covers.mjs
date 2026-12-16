import sharp from "sharp"
import { mkdir, readFile } from "node:fs/promises"

const courses = JSON.parse(await readFile("courses.json", "utf8"))
await mkdir("public/covers", { recursive: true })
for (const [index, [slug]] of courses.entries()) {
  const sheet = sharp("art/sheet-" + Math.floor(index / 6) + ".png")
  const { width, height } = await sheet.metadata()
  const col = index % 2
  const row = Math.floor(index % 6 / 2)
  const tile = { left: col * width / 2 + 2, top: Math.round(row * height / 3) + 3,
    width: width / 2 - 4, height: Math.floor(height / 3) - 6 }
  await sheet.extract(tile).webp({quality: 90}).toFile("public/covers/" + slug + ".webp")
}
await sharp("art/feature.png").webp({quality: 90}).toFile("public/covers/feature.webp")
