"use client"

import { useEffect, useLayoutEffect, useState } from "react"
import { BannerArt } from "./banner-art"
import Link from "next/link"
import { cover, route, stats, type Summary } from "./catalog"

export function Appearance() {
  function toggle() {
    const el = document.documentElement
    const dark = el.dataset.theme ? el.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches
    const next = dark ? "light" : "dark"
    el.dataset.theme = next
    try { localStorage.setItem("deepprep:theme", next) } catch { /* Keep the current tab usable. */ }
  }
  return <button className="theme" onClick={toggle} aria-label="Switch light and dark theme" title="Switch theme">
    <svg viewBox="0 0 24 24" width="29" height="29" aria-hidden="true">
      <path className="moon" d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>
      <path className="sun" d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0"/>
    </svg>
  </button>
}

function Arrow() {
  return <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>
}

const courseKey = "deepprep:last-course"
let recent = ""

export function CourseVisit({slug}: {slug: string}) {
  useLayoutEffect(() => {
    function remember() {
      recent = slug
      try { localStorage.setItem(courseKey, slug) } catch { /* Use in-memory navigation. */ }
    }
    remember()
    window.addEventListener("pageshow", remember)
    return () => window.removeEventListener("pageshow", remember)
  }, [slug])
  return null
}

export function Catalog({items}: {items: Summary[]}) {
  const [query, setQuery] = useState("")
  const [resume,setResume]=useState<{name:string;count:number;total:number;interview?:boolean}|null>(null)
  const [last, setLast] = useState<string | null>(null)
  useLayoutEffect(() => {
    function restore() {
      let slug = recent
      try { slug = localStorage.getItem(courseKey) ?? "" } catch { /* Storage may be unavailable. */ }
      setLast(slug)
      try {setResume(slug==="dsa"?JSON.parse(localStorage.getItem("deepprep:resume")||"null"):null)} catch {setResume(null)}
    }
    restore()
    window.addEventListener("pageshow", restore)
    window.addEventListener("storage", restore)
    return () => {
      window.removeEventListener("pageshow", restore)
      window.removeEventListener("storage", restore)
    }
  }, [])
  const visited = items.find(c => c.slug === last)
  const current = visited ?? items.find(c => c.slug === "reactjs") ?? items[0]
  const clean = (s: string) => s.toLowerCase().replace(/[\s.-]+/g, "")
  const visible = items.filter(c => [c.title,c.aliases,c.slug].some(s => clean(s).includes(clean(query))))
  return <main className="catalog">
    <div className="intro"><h1>Courses</h1><p>Explore articles by topic or practice coding patterns.</p></div>
    <section className="feature" data-ready={last !== null}>
      <BannerArt key={current.slug} slug={current.slug} />
      <div className="eyebrow">{visited ? "Continue learning" : "Currently learning"}</div>
      <h2>{resume?"DSA · "+resume.name:current.title}</h2>
      <p>{resume?resume.count+" of "+resume.total+(resume.interview?" problems solved":" important problems solved"):stats(current)}</p>
      <div className="courseActions">{current.slug==="dsa"&&<Link className="open" href={resume?.interview?"/practice/#interview-ready":"/practice/"}>{resume?"Resume practice":"Start practice"} <Arrow /></Link>}
      <Link className="open" href={route(current.slug)}>Open course <Arrow /></Link></div>
    </section>
    <div className="tools">
      <h2>All courses</h2><span aria-live="polite">{visible.length}</span><i />
      <label className="search">
        <svg width="25" height="25" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6"/></svg>
        <input type="search" placeholder="Search courses" aria-label="Search courses" value={query} onChange={e=>setQuery(e.target.value)} />
      </label>
    </div>
    <div className="grid">
      {visible.map(c => <Link key={c.slug} className="card" href={route(c.slug)}>
        <img src={cover(c.slug)} loading={items.indexOf(c)<3 ? "eager":"lazy"} alt="" />
        <div><h3>{c.title}</h3><p>{stats(c)}<Arrow /></p></div>
      </Link>)}
    </div>
    {!visible.length && <div className="empty">No courses found. <button onClick={()=>setQuery("")}>Clear search</button></div>}
  </main>
}

export function ReadingProgress() {
  const [percent, setPercent] = useState(0)
  useEffect(() => {
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setPercent(max <= 0 ? 100 : Math.round(Math.max(0,Math.min(1,window.scrollY/max))*100))
    }
    update()
    window.addEventListener("scroll", update, {passive:true})
    window.addEventListener("resize", update)
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])
  return <div className="meter"><progress aria-label="Reading progress" value={percent} max="100" />{percent}% read</div>
}
