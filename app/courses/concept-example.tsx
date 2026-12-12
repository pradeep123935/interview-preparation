import styles from "./java-prep.module.css"

export default function ConceptExample({ children }: { children: string }) {
  return <div className={styles.conceptExample}>
    <strong>Example</strong>
    <p>{children}</p>
  </div>
}
