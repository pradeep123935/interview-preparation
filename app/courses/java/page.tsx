import JavaPrep from "../java-prep"
import { javaSections } from "../java-quiz-bank"
import { LegacyJavaQuery } from "../legacy-navigation"

export default function JavaOverview() {
  return <main>
    <LegacyJavaQuery conceptCounts={javaSections.map(({ chapter }) => chapter.topics.length)} />
    <JavaPrep />
  </main>
}
