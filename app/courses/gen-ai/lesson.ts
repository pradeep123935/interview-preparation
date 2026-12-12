export type Lesson = {
  slug: string
  title: string
  summary: string
  example: string
  code?: string
  result?: string
  question: string
  answer: string
  sources: { label: string; url: string }[]
}
