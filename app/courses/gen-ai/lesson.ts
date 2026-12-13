export type Lesson = {
  slug: string
  title: string
  summary: string
  comparison?: { approach: string; runtime: string; use: string }[]
  example: string
  install?: string
  requirements?: string
  code?: string
  result?: string
  question: string
  answer: string
  sources: { label: string; url: string }[]
}
