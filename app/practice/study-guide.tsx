"use client"

import { useState } from "react"
import content from "./guides.json"

type Item = { id: string; title: string }
type Template = { idea: string; code: string }
type Session = { think: string; templates: Record<string, string> }
const templates: Record<string, Template> = content.templates
const guides: Record<string, { think: string; template: string }> = content.guides
const sessions: Record<string, Session> = content.sessions

function JavaExample({ example }: { example: Template }) {
  const [message, setMessage] = useState("")
  async function copy() {
    try {
      await navigator.clipboard.writeText(example.code)
      setMessage("Copied")
    } catch {
      setMessage("Select the code to copy it manually.")
    }
  }
  return <div className="guideExample">
    <h4>Key idea</h4>
    <p>{example.idea}</p>
    <div className="guideTools">
      <h4>Java template</h4>
      <span role="status">{message}</span>
      <button type="button" onClick={copy}>Copy code</button>
    </div>
    <pre tabIndex={0}><code>{example.code}</code></pre>
    <small>Adapt the variables, helper methods and types to the problem. Trace a small input before you code.</small>
  </div>
}

export default function StudyGuide({ group, items }: { group: string; items?: Item[] }) {
  const [expanded, setExpanded] = useState(false)
  const [choice, choose] = useState("")
  const session = items ? sessions[group] : undefined
  const guide = guides[group]
  const current = items?.find(item => item.id === choice) ?? items?.[0]
  const key = session && current ? session.templates[current.id] : guide.template
  return <details className="studyGuide" onToggle={e => setExpanded(e.currentTarget.open)}>
    <summary>How to think about it · Java template</summary>
    {expanded && <div className="guideBody">
      <h4>How to approach this {session ? "session" : "group"}</h4>
      <p>{session?.think ?? guide.think}</p>
      {session && current && <label>
        Choose a problem
        <select value={current.id} onChange={e => choose(e.target.value)}>
          {items?.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </label>}
      <JavaExample key={current?.id ?? key} example={templates[key]} />
    </div>}
  </details>
}
