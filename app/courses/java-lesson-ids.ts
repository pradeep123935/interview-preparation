import { javaSections } from "./java-quiz-bank"
import { javaTopicPath } from "./java-paths"

export const topicIds = javaSections.map(({ chapter }, topic) =>
  chapter.topics.map((_, index) => javaTopicPath(topic + 1, index + 1))
)
export const javaLessonIds = topicIds.flat()
