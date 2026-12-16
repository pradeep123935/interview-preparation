import { Fragment } from "react"

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*|\x60[^\x60]+\x60|\[[^\]]+\]\(https?:\/\/[^)]+\))/g).map((t,i) => {
    if (i % 2 === 0) return t
    if (t.startsWith("**")) return <strong key={i}>{t.slice(2,-2)}</strong>
    if (t.startsWith("[")) return <a key={i} href={t.slice(t.indexOf("](")+2,-1)}>{t.slice(1,t.indexOf("]("))}</a>
    return <code key={i}>{t.slice(1,-1)}</code>
  })
}

function highlight(code: string) {
  return code.split(/(\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:class|public|const|let|var|function|return|if|else|import|from|export|new|true|false|def|async|await|SELECT|WHERE|FROM|JOIN|\d+)\b)/g)
    .map((part,i) => i % 2 ? <span key={i} className={part.startsWith("//") ? "comment" : /^["']/.test(part) ? "literal" : "keyword"}>{part}</span> : part)
}

export function Markdown({body}: {body:string}) {
  const chunks = body.split(/^\x60{3}[^\n]*$/gm)
  const sections = chunks.flatMap((part,i) => i % 2 ? [] :
    part.split(/\n\s*\n/).map(s => s.trim()).filter(s => s.startsWith("## ")))
  let section = 0
  return <>
    {sections.length >= 4 && <details className="contents">
      <summary>In this article</summary>
      <nav aria-label="Article contents">{sections.map((heading,n) =>
        <a key={n} href={"#section-" + (n+1)}>{inline(heading.slice(3))}</a>)}</nav>
    </details>}
    {chunks.map((chunk,i) => {
    if (i % 2) return <pre key={i} tabIndex={0}><code>{highlight(chunk.trimEnd().replace(/^\n/,""))}</code></pre>
    return <Fragment key={i}>{chunk.trim().split(/\n\s*\n/).map((block,j) => {
      if (!block) return null
      if (/^:::(timeline|choices) /.test(block) && block.endsWith("\n:::")) {
        const [heading, ...rows] = block.slice(0,-4).split("\n")
        const type = heading.startsWith(":::choices") ? "choices" : "timeline"
        return <figure className={"lesson " + type} key={j}>
          <figcaption>{heading.slice(type.length+4)}</figcaption>
          <ol>{rows.map((row,k) => {
            const [label, action, note] = row.split(" | ")
            return <li key={k}><span>{label}</span><div><b>{action}</b>{note}</div></li>
          })}</ol>
        </figure>
      }
      if (block.startsWith("## ")) return <h2 key={j} id={"section-" + (++section)}>{inline(block.slice(3))}</h2>
      if (block.startsWith("### ")) return <h3 key={j}>{inline(block.slice(4))}</h3>
      if (block.startsWith("> ")) return <blockquote key={j}>{inline(block.slice(2))}</blockquote>
      if (/^(- |\d+\. )/.test(block)) {
        const List = block.startsWith("-") ? "ul" : "ol"
        return <List key={j}>{block.split("\n").map((line,n)=><li key={n}>{inline(line.replace(/^(- |\d+\. )/,""))}</li>)}</List>
      }
      return <p key={j}>{inline(block)}</p>
    })}</Fragment>
  })}</>
}
