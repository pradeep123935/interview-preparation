import { threadingScenarios } from "./threading-cases"
import { introQuizzes } from "./intro-quizzes"
import { javaChapters } from "./java-chapters"
import { advancedJavaChapters } from "./advanced-java-chapters"

export const advancedTopicStart = javaChapters.length

export const javaSections = [...javaChapters, ...advancedJavaChapters].map((chapter, index) => ({
  chapter,
  quizzes: index === 0
    ? introQuizzes.map((quiz, set) => ({ id: `intro-${set + 1}`, ...quiz }))
    : chapter.title === "Multithreading"
    ? [
        { id: "topic-18", title: "Quick review", items: chapter.quiz },
        { id: "threading-scenarios", title: "Production scenarios", items: threadingScenarios },
      ]
    : [{ id: `topic-${index + 1}`, title: "Topic quiz", items: chapter.quiz }],
}))

