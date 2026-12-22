"use client"

import StudyGuide from "./study-guide"
import Link from "next/link"
import { useEffect, useState } from "react"
import phaseOne from "./phase-one.json"
import phaseTwo from "./phase-2.json"
import phaseThree from "./phase-3.json"
import phaseFour from "./phase-4.json"
import syllabus from "./interview-ready.json"
import patterns from "./patterns.json"
import { solutions } from "./solutions"
import "./practice.css"

const key = "deepprep:practice:v1"
const intervals = [1,3,7,14,30]
type Entry = { solved?: number; reviewed?: number; notes?: string; saved?: boolean }
type Journal = Record<string,Entry>
const groups = patterns.map((p,index)=>({...p,index,items:p.rows.map(([title,difficulty,priority])=>({
  title,difficulty,core:priority==="important",index,
  id:title.toLowerCase().replace(/['’!,%?]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/-$/,"")
}))}))
type Problem = typeof groups[number]["items"][number]
const all = groups.flatMap(p=>p.items)
const byId = new Map(all.map(p=>[p.id,p]))
const track = syllabus.map((session,i)=>({
  ...session, number:i+1, items:session.ids.map(id=>byId.get(id)!)
}))
const trackItems=track.flatMap(s=>s.items)
const sessionOf=new Map(track.flatMap(s=>s.ids.map(id=>[id,s] as const)))
const topics=Array.from(new Set(track.map(s=>s.topic)))
const trackHash="#interview-ready"
const exercises:Record<string,string>={
  "cyclic-sort":"An array of length n contains every integer from 1 through n once. Sort it in place in linear time using constant extra space. Example: [3, 1, 4, 2] → [1, 2, 3, 4].",
  "kth-smallest-number-in-m-sorted-lists":"Given ascending integer lists and a one-based rank k, return the kth smallest element across all lists. Count duplicates separately. Lists may be empty. Avoid merging the entire input. Example: [[1, 4], [1, 3, 8], [2]], k = 4 → 3.",
  "schedule-tasks-on-minimum-machines":"Each task occupies one machine from its start up to, but excluding, its end. Return the fewest machines needed and a machine ID for each task in input order. Example: [[3, 5], [1, 4], [5, 6]] → 2 machines, [1, 2, 1].",
  "find-the-corrupt-pair":"An array of n integers in 1 through n has one repeated value and one missing value. Return [repeated, missing] in linear time and constant extra space. Restore the original input before returning. Example: [3, 1, 2, 3] → [3, 4]."
}
function day(time=Date.now()){
  const d = new Date(time)
  return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
}
const phases = [phaseOne, phaseTwo, phaseThree, phaseFour]
const courses:Record<string,{title:string;start:string[];more:string[]}[]> =
  Object.assign({}, ...phases.map(phase=>phase.catalog))
const gfg:Record<string,string> = Object.assign({}, ...phases.map(phase=>phase.links))
gfg["0-1-knapsack"]=gfg["0-1-knapsack-problem"]
const aliases:Record<string,string> = {
  "jump-game-i":"jump-game", "gas-stations":"gas-station", "maximize-capital":"ipo",
  "sqrt-x":"sqrtx",
  "longest-subarray-with-diff-at-most-limit":"longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit",
  "set-matrix-zeros":"set-matrix-zeroes",
  "level-order-traversal-of-binary-tree":"binary-tree-level-order-traversal",
  "insert-delete-getrandom-o-1":"insert-delete-getrandom-o1",
  "pow-x-n":"powx-n",


}
function platform(q:Problem){return exercises[q.id]?"DeepPrep":gfg[q.id]?"GFG":"LeetCode"}
function destination(q:Problem){
  if(exercises[q.id])return "#"+(q.index+1)+"/"+q.id+"/problem"
  return gfg[q.id] || "https://leetcode.com/problems/"+(aliases[q.id]||q.id)+"/"
}
function find(q:Problem){
  return "https://leetcode.com/problemset/?search="+encodeURIComponent(q.title)
}
function readRoute(){
  const [group,id,tab] = location.hash.slice(1).split("/")
  const interview=group==="interview-ready"
  const item = interview&&!sessionOf.has(id)?undefined:byId.get(id)
  return {interview,index:item?.index ?? groups[Number(group)-1]?.index ?? 0,id:item?.id || "",
    tab:item ? (["solution","notes"].includes(tab)?tab:"problem") : (["review","progress","guide"].includes(id)?id:"problems")}
}

export default function Practice(){
  const [route,setRoute]=useState({interview:false,index:0,id:"",tab:"problems"})
  const [book,setBook]=useState<Journal>({})
  const [ready,setReady]=useState(false)
  const [warning,warn]=useState("")
  const [phase,setPhase]=useState(1)
  const [filter,setFilter]=useState("")
  const [query,search]=useState("")
  const [technique,setTechnique]=useState("")
  const [mode,setMode]=useState<"default"|"important"|"all">("default")
  const [level,setLevel]=useState("")
  const [status,setStatus]=useState("")
  const [today,setToday]=useState(()=>day())
  const p=groups[route.index], selected=byId.get(route.id), tab=route.tab
  const interview=route.interview
  const root=interview?trackHash:"#"+(p.index+1)
  const done=(q:Problem)=>!!book[q.id]?.solved
  const due=(q:Problem)=>{
    const e=book[q.id]
    return !!e?.solved && today-day(e.solved)>=intervals[e.reviewed||0]
  }
  const focus=p.items.filter(q=>q.core)
  const lessons=courses[p.name]||[]
  const core=mode==="default"?!lessons.length:mode==="important"
  const subset=core?focus:p.items
  const grouped=lessons.length>0 && tab==="problems" && !query.trim()
  const matchingLessons=lessons.filter(l=>l.title.toLowerCase().includes(technique.trim().toLowerCase()))
  const matchingIds=new Set(matchingLessons.flatMap(l=>[...l.start,...l.more]))
  const starters=matchingLessons.flatMap(l=>l.start.map(id=>byId.get(id)!)).filter(q=>!core||q.core)
  const complete=subset.filter(done).length
  const review=(interview?trackItems:all).filter(q=>due(q)||book[q.id]?.saved)
  const shown=(tab==="review"?review:query.trim()?all:subset).filter(q=>
    (!query.trim()||q.title.toLowerCase().includes(query.trim().toLowerCase())) &&
    (!grouped||matchingIds.has(q.id)) && (!level||q.difficulty===level) && (!status||done(q)===(status==="Solved")))
  const visible=new Set(shown.map(q=>q.id))
  const next=(grouped?starters.find(q=>visible.has(q.id)&&!done(q)):undefined) || shown.find(q=>!done(q))
  const nextGroup=lessons.find(l=>next && (l.start.includes(next.id)||l.more.includes(next.id)))
  const open=(q:Problem,t="problem")=>(interview?trackHash:"#"+(q.index+1))+"/"+q.id+"/"+t
  const link=(q:Problem)=>exercises[q.id]?{href:open(q)}:{href:destination(q),target:"_blank",rel:"noopener noreferrer"}
  function update(q:Problem,patch:Entry){
    setBook(old=>({...old,[q.id]:{...old[q.id],...patch}}))
  }
  function toggle(q:Problem){
    update(q,{solved:done(q)?undefined:Date.now(),reviewed:0})
  }
  useEffect(()=>{
    function navigate(){
      const r=readRoute()
      setRoute(r)
      setMode("default")
      setTechnique("")
      setPhase(groups[r.index].phase)
      search("");setLevel("");setStatus("");setFilter("")
      window.scrollTo(0,0)
    }
    try{
      const saved=JSON.parse(localStorage.getItem(key)||"{}")
      if(!saved || typeof saved!=="object" || Array.isArray(saved))throw Error()
      setBook(saved)
      if(!location.hash)history.replaceState(null,"","#"+(localStorage.getItem("deepprep:pattern")||1))
    }catch{warn("Storage unavailable. Export your progress before leaving.")}
    navigate()
    setReady(true)
    window.addEventListener("hashchange",navigate)
    const timer=setInterval(()=>setToday(day()),60000)
    return ()=>{window.removeEventListener("hashchange",navigate);clearInterval(timer)}
  },[])
  useEffect(()=>{
    if(!ready||warning)return
    try{
      localStorage.setItem(key,JSON.stringify(book))
      localStorage.setItem("deepprep:last-course","dsa")
      localStorage.setItem("deepprep:pattern",interview?"interview-ready":String(p.index+1))
      localStorage.setItem("deepprep:resume",JSON.stringify(interview?{name:"Interview Ready",count:trackItems.filter(done).length,total:trackItems.length,interview:true}:{name:p.name,count:focus.filter(done).length,total:focus.length}))
    }catch{warn("Progress could not be saved. Export before leaving.")}
  },[ready,book,p,warning,interview])
  function backup(){
    const a=document.createElement("a")
    a.href=URL.createObjectURL(new Blob([JSON.stringify(book)],{type:"application/json"}))
    a.download="deepprep-progress.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  async function restore(file:File){
    try{
      const data=JSON.parse(await file.text())
      if(!data||typeof data!=="object"||Array.isArray(data))throw Error()
      for(const [id,e] of Object.entries(data as Journal)){
        if(!byId.has(id)||!e||typeof e!=="object"||Array.isArray(e)||
          typeof (e.notes??"")!=="string"||typeof (e.saved??false)!=="boolean"||
          !Number.isSafeInteger(e.solved??0)||!Number.isInteger(e.reviewed??0)||
          (e.reviewed??0)<0||(e.reviewed??0)>5)throw Error()
      }
      if(confirm("Replace this browser’s practice history with this backup?"))setBook(data)
    }catch{alert("Choose a valid DeepPrep progress backup.")}
  }
  const renderRow=(q:Problem)=><div key={q.id} className="row">
          <div><a href={open(q)}>{q.title}</a> <a className="source" {...link(q)} aria-label={platform(q)+" · "+q.title}>{platform(q)}{!exercises[q.id]&&" ↗"}</a>{(interview||query.trim()||tab==="review")&&<small>{groups[q.index].name}</small>}
          {tab==="review"&&<button className="action" onClick={()=>update(q,{saved:false,reviewed:due(q)?(book[q.id].reviewed||0)+1:book[q.id].reviewed})}>✓ Reviewed</button>}</div>
          <span className={q.difficulty}>{q.difficulty}</span>
          <button className={done(q)?"finished":""} aria-label={"Toggle solved for "+q.title} aria-pressed={done(q)} onClick={()=>toggle(q)}>{done(q)?"✓ Solved":"○ Not started"}</button>
          <a className="action" aria-label={"Solution for "+q.title} href={open(q,"solution")}>{"</>"} View</a>
          <a aria-label={"Notes for "+q.title} href={open(q,"notes")}>{book[q.id]?.notes?"● ":""}Notes</a>
        </div>
  const visibleItems=(ids:string[])=>ids.filter(id=>visible.has(id)).map(id=>byId.get(id)!)
  if(!ready)return <main>Loading practice…</main>
  const record=book[route.id]||{}
  return <main className="practice">
    <div className="crumb"><Link href="/">Courses</Link> / <Link href="/courses/dsa/">DSA</Link> / Practice</div>
    {warning&&<p role="alert">{warning}</p>}
    <nav className="trackSwitch" aria-label="Study track">
      <a href={"#"+(p.index+1)} aria-current={!interview?"page":undefined}>All patterns</a>
      <a href={trackHash} aria-current={interview?"page":undefined}>Interview Ready · 450</a>
    </nav>
    {interview&&!selected?<InterviewTrack done={done} renderRow={renderRow} review={review} tab={tab}
      query={query} search={search} level={level} setLevel={setLevel} status={status} setStatus={setStatus}
      backup={backup} restore={restore}/>:<div className="workspace">
    <aside>
      <h2>41 patterns</h2>
      <input type="search" aria-label="Find a pattern" placeholder="Find a pattern" value={filter} onChange={e=>setFilter(e.target.value)}/>
      {[1,2,3,4].map(n=>{
        const list=groups.filter(g=>g.phase===n&&g.name.toLowerCase().includes(filter.toLowerCase()))
        const expanded=phase===n||!!filter
        return list.length?<div key={n}>
          <button className="phase" aria-expanded={expanded} onClick={()=>{setPhase(expanded?0:n);setFilter("")}}>{expanded?"⌄":"›"}　Phase {n}</button>
          {expanded&&list.map(g=><a className="pattern" aria-current={p===g?"page":undefined} key={g.index} href={"#"+(g.index+1)}><small>{String(g.index+1).padStart(2,"0")}</small>{g.name}</a>)}
        </div>:null
      })}
    </aside>
    <section>
    {selected?<>
      <a className="action" href={root}>← {interview?"Interview Ready":p.name}</a>
      <div className="line"><h1>{selected.title}</h1><span className={selected.difficulty}>{selected.difficulty}</span></div>
      <nav>{["problem","solution","notes"].map(t=><a key={t} aria-current={t===tab?"page":undefined} href={open(selected,t)}>{t}</a>)}</nav>
      {tab==="solution"?(solutions[selected.id]?<pre>{solutions[selected.id]}</pre>:<div className="solution-space" aria-label="Empty solution"/>):
       tab==="notes"?<textarea aria-label="Personal notes" placeholder="Your approach, edge cases and mistakes…" value={record.notes||""} onChange={e=>update(selected,{notes:e.target.value})}/>:
       <div className="panel">
         <p>{selected.core?"Important":"Extra"} · Phase {p.phase} · {p.name}</p>
         {interview&&<p>Session {sessionOf.get(selected.id)?.number} · {sessionOf.get(selected.id)?.title}</p>}
         {exercises[selected.id]?<p>{exercises[selected.id]}</p>:<div className="line"><a target="_blank" rel="noopener noreferrer" className="primary" href={destination(selected)}>Open on {platform(selected)} ↗</a>
         {!gfg[selected.id]&&<a href={find(selected)} target="_blank" rel="noopener noreferrer">Search by title ↗</a>}</div>}
         <div className="line"><button onClick={()=>toggle(selected)}>{done(selected)?"✓ Solved · Undo":"Mark solved"}</button>
         <button onClick={()=>update(selected,{saved:!record.saved})}>{record.saved?"Remove from review":"Save for review"}</button></div>
       </div>}
    </>:<>
      <div className="line"><h1>{p.name}</h1><a className="outline" href={tab==="guide"?root:root+"/guide"}>{tab==="guide"?"Close guide":"Java guide"}</a></div>
      <nav>{["problems","review","progress"].map(t=><a key={t} aria-current={t===tab?"page":undefined} href={t==="problems"?root:root+"/"+t}>{t}{t==="review"&&review.length?" ("+review.length+")":""}</a>)}</nav>
      {tab==="guide"?<div className="panel"><h2>Pattern guide</h2><p>{p.about}</p><h3>When to use it</h3><p>{p.when}</p><strong>{p.cost}</strong><pre>{p.code}</pre></div>:
      tab==="progress"?<div className="panel">
        <h2>All patterns</h2>
        <p>{all.filter(done).length} / {all.length} solved · {all.filter(q=>q.core&&done(q)).length} / {all.filter(q=>q.core).length} important · {review.length} to review</p>
        <div className="line"><button onClick={backup}>Export progress</button><label className="outline">Import progress<input hidden type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)void restore(f);e.target.value=""}}/></label></div>
        <p>Notes and progress are stored in this browser.</p>
        {groups.map(g=><a className="score" href={"#"+(g.index+1)} key={g.index}><span>{g.name}</span><progress value={g.items.filter(done).length} max={g.items.length}/>{g.items.filter(done).length}/{g.items.length}</a>)}
      </div>:<>
      {tab==="review"?<div className="panel"><h2>Review across all patterns</h2><p>Saved problems and reviews due 1, 3, 7, 14 and 30 days after solving.</p></div>:
      !query.trim()&&<>
        <div className="up"><div><b>{next?"UP NEXT"+(nextGroup?" · "+nextGroup.title:""):!shown.length?"FILTERS":"COMPLETE"}</b><h2>{next?.title||(!shown.length?"No matching problems":"All shown problems solved")}</h2>
        {next&&<a className="primary" {...link(next)}>Solve on {platform(next)} ↗</a>}</div>
        <div className="cubes" aria-hidden>{[1,2,3,4,5].map(n=><i key={n}/>)}</div></div>
        <strong>{complete} of {subset.length} {core?"important ":""}problems solved</strong>
        <progress aria-label="Pattern progress" value={complete} max={subset.length}/>
      </>}
      <div className="line filters">
        {tab==="problems"&&!query.trim()&&<><button aria-pressed={core} onClick={()=>setMode("important")}>Important ({focus.length})</button><button aria-pressed={!core} onClick={()=>setMode("all")}>All ({p.items.length})</button></>}
        <input aria-label="Search problems" type="search" value={query} placeholder={tab==="review"?"Search review":"Search all patterns"} onChange={e=>search(e.target.value)}/>
        <select aria-label="Difficulty" value={level} onChange={e=>setLevel(e.target.value)}><option value="">Difficulty</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
        <select aria-label="Status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">Status</option><option>Solved</option><option>Not started</option></select>
      </div>
      {grouped&&<div className="line">
        <label htmlFor="technique">Find a group</label>
        <input id="technique" type="search" value={technique} placeholder="Filter by technique" onChange={e=>setTechnique(e.target.value)}/>
        <small>{matchingLessons.filter(l=>[...l.start,...l.more].some(id=>visible.has(id))).length} of {lessons.length} groups</small>
      </div>}
      {grouped&&shown.length>0?<div className="lessons" key={root+mode+level+status+technique}>
        <p>{core?"Showing important problems only. Choose All for the full starter sequence.":"Solve the starters in order. Try a variation without hints, then move on when you can explain the technique."}</p>
        {lessons.map((lesson,i)=>{
          if(!matchingLessons.includes(lesson))return null
          const first=visibleItems(lesson.start), extra=visibleItems(lesson.more)
          if(!first.length&&!extra.length)return null
          const solved=lesson.start.filter(id=>done(byId.get(id)!)).length
          return <details className="lessonGroup" key={lesson.title} open={lesson===nextGroup||!!technique||!!level||!!status||core}>
            <summary><span>{String(i+1).padStart(2,"0")} · {lesson.title}</span>
              <small>{solved===lesson.start.length?"✓ ":null}{solved}/{lesson.start.length} starters solved · {extra.length} variations</small>
            </summary>
            <StudyGuide group={p.name+"/"+lesson.title} />
            {first.length>0&&<><h3>Start here</h3>{first.map(renderRow)}</>}
            {extra.length>0&&<details className="variants" open={!first.length||!!level||!!status||core}>
              <summary>Practice variations ({extra.length})</summary>{extra.map(renderRow)}
            </details>}
          </details>
        })}
      </div>:
      <div className="rows">
        <div className="row labels"><span>Problem</span><span>Difficulty</span><span>Status</span><span>Solution</span><span>Notes</span></div>
        {shown.map(renderRow)}
        {!shown.length&&<p className="panel">{tab==="review"&&!review.length?"No reviews due.":"No matching problems."}</p>}
      </div>}
      </>}
    </>}
    </section></div>}
  </main>
}

type TrackProps={
  done:(q:Problem)=>boolean
  renderRow:(q:Problem)=>React.ReactNode
  review:Problem[]
  tab:string
  query:string
  search:(value:string)=>void
  level:string
  setLevel:(value:string)=>void
  status:string
  setStatus:(value:string)=>void
  backup:()=>void
  restore:(file:File)=>Promise<void>
}

function InterviewTrack({done,renderRow,review,tab,query,search,level,setLevel,status,setStatus,backup,restore}:TrackProps){
  const [topic,choose]=useState("")
  const needle=query.toLowerCase().trim()
  const completed=trackItems.filter(done).length
  const finished=track.filter(s=>s.items.every(done)).length
  const sessions=track.filter(s=>!topic||s.topic===topic).map(s=>({
    ...s, visible:s.items.filter(q=>
      (tab!=="review"||review.includes(q))&&
      (!level||q.difficulty===level)&&
      (!status||done(q)===(status==="Solved"))&&
      (!needle||[q.title,s.title,s.topic,groups[q.index].name,"session "+s.number].some(t=>t.toLowerCase().includes(needle)))
    )
  })).filter(s=>s.visible.length)
  const results=sessions.flatMap(s=>s.visible)
  const next=results.find(q=>!done(q))
  const current=next&&sessionOf.get(next.id)
  const filtered=!!(topic||needle||level||status)
  function clear(){choose("");search("");setLevel("");setStatus("")}
  return <section className="interview">
    <div className="line"><h1>Interview Ready</h1><strong>{completed} / {trackItems.length} solved</strong></div>
    <progress value={completed} max={trackItems.length} aria-label="Interview Ready progress"/>
    <p>{finished} of {track.length} sessions complete · Five problems per session · Progress shared with All patterns</p>
    <nav aria-label="Interview Ready sections">
      <a href={trackHash} aria-current={tab==="problems"?"page":undefined}>Sessions</a>
      <a href={trackHash+"/review"} aria-current={tab==="review"?"page":undefined}>Review ({review.length})</a>
      <a href={trackHash+"/progress"} aria-current={tab==="progress"?"page":undefined}>Progress</a>
    </nav>
    {tab==="progress"?<div className="panel">
      <h2>Progress by topic</h2>
      {topics.map(name=>{
        const list=track.filter(s=>s.topic===name).flatMap(s=>s.items)
        const count=list.filter(done).length
        return <a className="score" key={name} href={trackHash} onClick={()=>choose(name)}>
          <span>{name}</span><progress value={count} max={list.length} aria-label={name}/>{count}/{list.length}
        </a>
      })}
      <p>Notes and progress live in this browser. Backups include both tracks.</p>
      <div className="line"><button onClick={backup}>Export progress</button>
        <label className="outline">Import progress<input hidden type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)void restore(f);e.target.value=""}}/></label>
      </div>
    </div>:<>
      {tab==="review"?<p>Saved problems and scheduled reviews from this track.</p>:
      next&&current?<div className="up">
        <div><b>SESSION {current.number} / {track.length} · {current.topic}</b>
          <h2>{next.title}</h2>
          <a className="primary" href={trackHash+"/"+next.id+"/problem"}>{completed?"Continue":"Start"} practice →</a>
        </div>
        <div className="cubes" aria-hidden>{current.items.map(q=><i key={q.id} className={done(q)?"filled":""}/>)}</div>
      </div>:<p>{completed===trackItems.length?"All 450 solved. Revisit saved problems in Review.":"No unsolved problems match these filters."}</p>}
      <div className="line filters">
        <select value={topic} aria-label="Topic" onChange={e=>choose(e.target.value)}>
          <option value="">All topics</option>{topics.map(t=><option key={t}>{t}</option>)}
        </select>
        <input value={query} type="search" aria-label="Search Interview Ready" onChange={e=>search(e.target.value)} placeholder="Problem, pattern or session"/>
        <select aria-label="Difficulty" value={level} onChange={e=>setLevel(e.target.value)}><option value="">Difficulty</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
        <select aria-label="Status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">Status</option><option>Solved</option><option>Not started</option></select>
        {filtered&&<button onClick={clear}>Clear filters</button>}
      </div>
      {!results.length?<p className="panel">{tab==="review"&&!review.length?"No reviews due.":"No matching problems."}</p>:
        tab==="review"?<div className="rows">{results.map(renderRow)}</div>:
        <div className="lessons" key={[topic,needle,status,level].join("/")}>
          {filtered&&<p>{results.length} matching problems</p>}
          {sessions.map(s=><details className="lessonGroup" key={s.number} open={current?.number===s.number||filtered}>
            <summary><span>{String(s.number).padStart(2,"0")} · {s.title}</span>
              <small>{s.topic} · {s.items.filter(done).length}/5 solved</small>
            </summary>
            <StudyGuide group={s.title} items={s.visible} />
            {s.visible.map(renderRow)}
          </details>)}
        </div>}
    </>}
  </section>
}
