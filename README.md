# DeepPrep

[Course catalog](https://pradeep123935.github.io/interview-preparation/)

This is a read-only Next.js static site. The 19 course names, slugs and search aliases are listed in [courses.json](courses.json). No sample articles are included.

The homepage shows the last course opened in this browser, including direct visits to articles. This preference stays in local storage. First-time visitors see ReactJS. Miscellaneous uses its own artwork in `art/miscellaneous.png`. Each numbered sheet in art/ holds six courses in courses.json order, with one wide banner per row in the banner sheets.

## Publish a post

For standalone posts, use `content/miscellaneous/01-my-first-post.md`.

1. Create a file at `content/<course-slug>/01-article-name.md` using lowercase letters, digits and hyphens. Use zero-padded prefixes for reading order.
2. Start with a single `# Title` line and a short opening paragraph. Separate paragraphs and headings with blank lines.
3. The supported Markdown subset includes second- and third-level headings, bold, inline code, HTTPS links, simple lists, blockquotes and fenced code. The reader escapes raw HTML. Code colors cover common keywords, strings and comments.
4. Optionally place a matching wide image at `public/covers/<course-slug>/01-article-name.webp`. Otherwise the course illustration is used.
5. Push to master. GitHub Pages rebuilds article lists, counts, navigation and estimated reading times at 220 words per minute.

## Run locally

Use Node 22, then run `npm ci` and `npm run dev`. The production command is `npm run build -- --webpack`. The prebuild script prepares WebP covers from the original artwork in art/. Set NEXT_PUBLIC_BASE_PATH to the repository path when deploying under a subdirectory.

## DSA practice

Open /practice/ to study 41 patterns across four phases. Problem titles, priorities, difficulty and Java pattern guides are in app/practice/patterns.json. External problem URLs are derived from titles. Use Search by title if a slug differs. Progress and notes stay in browser storage. Export them from Progress to transfer to another browser.

Solution tabs start empty. After practice, copy the problem ID between the phase-independent pattern number and /solution in the URL. Add that key and a Java source string to app/practice/solutions.ts. This publishes the solution to everyone visiting the site. Keep personal notes in the Notes tab.
