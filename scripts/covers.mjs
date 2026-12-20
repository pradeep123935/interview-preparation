import sharp from "sharp"
import { mkdir, readFile } from "node:fs/promises"

const courses = JSON.parse(await readFile("courses.json", "utf8"))
await mkdir("public/covers", { recursive: true })
for (const [index, [slug]] of courses.entries()) {
  if (slug === "miscellaneous") {
    const source = sharp("art/miscellaneous.png")
    await source.clone().extract({left:0, top:52, width:2172, height:620})
      .resize(1280).webp({quality:92}).toFile("public/covers/banner-" + slug + ".webp")
    await source.clone().extract({left:814, top:60, width:1358, height:604})
      .resize(764).webp({quality:90}).toFile("public/covers/" + slug + ".webp")
    continue
  }
  const sheet = sharp("art/sheet-" + Math.floor(index / 6) + ".png")
  const { width, height } = await sheet.metadata()
  const col = index % 2
  const row = Math.floor(index % 6 / 2)
  const tile = { left: col * width / 2 + 2, top: Math.round(row * height / 3) + 3,
    width: width / 2 - 4, height: Math.floor(height / 3) - 6 }
  await sheet.extract(tile).webp({quality: 90}).toFile("public/covers/" + slug + ".webp")

  const banner = sharp("art/banners-" + Math.floor(index / 6) + ".png")
  const size = await banner.metadata()
  const strip = Math.floor(size.height / 6)
  await banner.extract({left:0, top:(index % 6) * strip + 2, width:size.width, height:strip - 4})
    .webp({quality:92}).toFile("public/covers/banner-" + slug + ".webp")
}

await mkdir("public/covers/reactjs", { recursive: true })
await sharp("art/01-useeffect-best-practices.png").resize({width:1500,withoutEnlargement:true})
  .webp({quality:90}).toFile("public/covers/reactjs/01-useeffect-best-practices.webp")

await mkdir("public/covers/java", { recursive: true })
await sharp("art/01-file-handling-and-the-decorator-pattern.png").resize({width:1500,withoutEnlargement:true})
  .webp({quality:90}).toFile("public/covers/java/01-file-handling-and-the-decorator-pattern.webp")
