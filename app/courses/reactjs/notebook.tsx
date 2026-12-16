"use client"

import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from "react"
import { notes } from "./notes"
import s from "../../home.module.css"

type Topic = { id: string; title: string; body: string }
const storageKey = "deepprep:reactjs:topics:v1"
const themeKey = "deepprep:theme"

const paths = {
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0",
  moon: "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z",
  plus: "M12 5v14M5 12h14",
  down: "m6 9 6 6 6-6",
  close: "m6 6 12 12M6 18 18 6",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6",
  export: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  import: "M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5",
  edit: "m4 16 12-12a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4",
  device: "M4 4h16v12H4zM8 20h8m-4-4v4",
}

function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

export function Appearance() {
  const [dark, setDark] = useState<boolean | null>(null)
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const read = () => {
      const choice = document.documentElement.dataset.theme
      setDark(choice ? choice === "dark" : media.matches)
    }
    read()
    media.addEventListener("change", read)
    return () => media.removeEventListener("change", read)
  }, [])
  function choose(value: boolean) {
    const choice = value ? "dark" : "light"
    document.documentElement.dataset.theme = choice
    setDark(value)
    try { localStorage.setItem(themeKey, choice) } catch { /* Session only */ }
  }
  return <div className={s.themes} role="group" aria-label="Appearance">
    <button aria-label="Light theme" aria-pressed={dark === false} onClick={() => choose(false)}><Icon name="sun" /><span>Light</span></button>
    <button aria-label="Dark theme" aria-pressed={dark === true} onClick={() => choose(true)}><Icon name="moon" /><span>Dark</span></button>
  </div>
}

function readTopics(raw: string): Topic[] {
  const list: unknown = JSON.parse(raw)
  if (!Array.isArray(list) || !list.every(t => t && typeof t.title === "string" && t.title.trim() && typeof t.body === "string")) throw Error()
  return list.map(t => ({ id: crypto.randomUUID(), title: t.title.trim(), body: t.body }))
}

export default function Notebook() {
  const [topics, setTopics] = useState<Topic[]>([])
  const [ready, setReady] = useState(false)
  const [message, setMessage] = useState("")
  const [query, setQuery] = useState("")
  const [draft, setDraft] = useState<Topic | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState("")
  const modal = useRef<HTMLDialogElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const version = useRef<string | null>(null)

  useEffect(() => {
    try {
      version.current = localStorage.getItem(storageKey)
      setTopics(readTopics(version.current ?? JSON.stringify(notes)))
      setReady(true)
    } catch {
      setMessage("Unable to read your topics. Check browser storage access and reload.")
    }
  }, [])

  function save(next: Topic[]) {
    try {
      if (version.current !== localStorage.getItem(storageKey)) return "Topics changed in another tab. Copy any unsaved text and reload."
      const value = JSON.stringify(next)
      localStorage.setItem(storageKey, value)
      version.current = value
      setTopics(next)
      setQuery("")
      setMessage("")
      return ""
    } catch { return "Could not save. Check your browser’s storage space and permissions." }
  }

  function open(topic?: Topic) {
    setDraft(topic ?? { id: "", title: "", body: "" })
    setDeleting(false)
    setError("")
    modal.current?.showModal()
    modal.current?.querySelector("input")?.focus()
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!draft) return
    const title = draft.title.trim()
    if (!deleting && !title) return setError("Enter a topic title.")
    const item = { ...draft, title, id: draft.id || crypto.randomUUID() }
    const next = deleting ? topics.filter(t => t.id !== draft.id)
      : draft.id ? topics.map(t => t.id === draft.id ? item : t) : [item, ...topics]
    const failure = save(next)
    if (failure) return setError(failure)
    modal.current?.close()
  }

  function download() {
    const data = topics.map(({title, body}) => ({title, body}))
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }))
    const link = document.createElement("a")
    link.href = url
    link.download = "reactjs-topics.json"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]
    event.target.value = ""
    if (!selected) return
    try {
      const incoming = readTopics(await selected.text())
      const seen = new Set(topics.map(t => JSON.stringify([t.title, t.body])))
      const unique = incoming.filter(t => {
        const key = JSON.stringify([t.title, t.body])
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      if (!unique.length) return setMessage("No new topics in this backup.")
      setMessage(save([...unique, ...topics]) || "Imported " + unique.length + " new topic" + (unique.length === 1 ? "." : "s."))
    } catch { setMessage("Choose a valid DeepPrep topics JSON backup.") }
  }

  const search = query.trim().toLowerCase()
  const visible = topics.filter(t => (t.title + " " + t.body).toLowerCase().includes(search))

  return <main className={s.main}>
    <section className={s.hero} aria-labelledby="course">
      <div>
        <div className={s.status}>Currently learning</div>
        <h1 id="course">ReactJS</h1>
        <p>My learning notebook</p>
      </div>
      <svg className={s.atom} viewBox="0 0 300 200" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="5">
          {[0,60,120].map(angle => <ellipse key={angle} cx="150" cy="100" rx="105" ry="39" transform={"rotate(" + angle + " 150 100)"} />)}
        </g>
        <circle cx="150" cy="100" r="17" fill="currentColor"/>
      </svg>
    </section>

    <div className={s.heading}>
      <h2>My topics <span>{topics.length}</span></h2>
      <button className={s.primary} disabled={!ready} onClick={() => open()}><Icon name="plus" />Add topic</button>
    </div>
    {topics.length > 0 && <label className={s.search}>
      <Icon name="search"/><input type="search" aria-label="Search topics and notes" placeholder="Search topics and notes" value={query} onChange={e => setQuery(e.target.value)} />
    </label>}
    {message && <p role="status" className={s.notice}>{message}</p>}
    {ready && topics.length === 0 && <div className={s.empty}>
      <svg width="92" height="78" viewBox="0 0 92 78" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="25" y="10" width="43" height="55" rx="6" transform="rotate(12 46 37)" fill="var(--tint)" />
        <rect x="19" y="12" width="44" height="56" rx="6" fill="var(--surface)" />
        <path d="M29 13v54M15 25h8m-8 14h8m-8 14h8M36 26h18m-18 8h12"/>
        <path d="M44 54l3-10 24-24q4-4 8 0t0 8L55 52z" fill="var(--tint)"/><path d="m67 24 8 8M47 44l8 8"/>
      </svg>
      <h3>No topics yet</h3>
      <p>Add a topic as you learn it. You can write notes anytime.</p>
    </div>}
    {topics.length > 0 && !visible.length && <p className={s.notice}>No matching topics.</p>}
    {visible.map(t => <details key={t.id} className={s.topic}>
      <summary><Icon name="down"/>{t.title}</summary>
      <div className={s.detail}>
        <p>{t.body || "No notes yet."}</p>
        <button onClick={() => open(t)}><Icon name="edit"/>Edit topic</button>
      </div>
    </details>)}
    <footer className={s.footer}>
      <span><Icon name="device"/>Saved in this browser only</span>
      <div>
        <input hidden type="file" accept=".json,application/json" ref={file} onChange={upload} aria-label="Choose backup"/>
        <button disabled={!ready} onClick={() => file.current?.click()}><Icon name="import"/>Import</button>
        <button disabled={!topics.length} onClick={download}><Icon name="export"/>Export</button>
      </div>
    </footer>

    <dialog className={s.dialog} ref={modal} aria-labelledby="editor-title">
      <form onSubmit={submit}>
        <div className={s.row}>
          <h2 id="editor-title">{deleting ? "Delete topic?" : draft?.id ? "Edit topic" : "Add topic"}</h2>
          <button type="button" aria-label="Close" onClick={() => modal.current?.close()}><Icon name="close"/></button>
        </div>
        {deleting ? <p>This will remove “{draft?.title}” and its notes from this browser.</p> : <>
          <label>Topic title<input required value={draft?.title ?? ""} onChange={e => draft && setDraft({...draft,title:e.target.value})} placeholder="What did you learn?" /></label>
          <label>Notes (optional)<textarea rows={7} value={draft?.body ?? ""} onChange={e => draft && setDraft({...draft,body:e.target.value})} placeholder="Write in your own words…" /></label>
        </>}
        {error && <p role="alert">{error}</p>}
        <div className={s.actions}>
          {draft?.id && !deleting && <button type="button" className={s.remove} onClick={() => setDeleting(true)}>Delete</button>}
          <button type="button" onClick={() => deleting ? setDeleting(false) : modal.current?.close()}>Cancel</button>
          <button type="submit" className={deleting ? s.danger : s.primary}>{deleting ? "Delete topic" : "Save topic"}</button>
        </div>
      </form>
    </dialog>
  </main>
}
