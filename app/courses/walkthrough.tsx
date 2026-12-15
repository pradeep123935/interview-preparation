import { walkthroughs } from "./walkthroughs"
import styles from "./walkthrough.module.css"

export default function Walkthrough({ topic, title }: { topic: number; title: string }) {
  const trace = walkthroughs[topic]?.[title]
  if (!trace) return null
  const [start, step, result, explanation] = trace

  return <figure className={styles.trace}>
    <figcaption>Step by step</figcaption>
    <ol>
      {[start, step, result].map((value, i) => (
        <li key={i}>
          <strong>{["Start", "Step", "Result"][i]}</strong>
          <span>{value}</span>
        </li>
      ))}
    </ol>
    <p>{explanation}</p>
  </figure>
}
