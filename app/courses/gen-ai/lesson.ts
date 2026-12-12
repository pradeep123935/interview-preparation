export type Lesson = {
  slug: string
  title: string
  summary: string
  comparison?: { approach: string; runtime: string; use: string }[]
  example: string
  code?: string
  result?: string
  question: string
  answer: string
  sources: { label: string; url: string }[]
}
