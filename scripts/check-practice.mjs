import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

function read(file) {
  return JSON.parse(readFileSync(new URL("../app/practice/"+file+".json", import.meta.url), "utf8"))
}
const patterns = read("patterns")
const {templates, guides, sessions} = read("guides")
const checked = new Set()
function checkTemplate(key) {
  const t = templates[key]
  assert(t?.idea?.trim() && t?.code?.trim(), "Missing Java guide: "+key)
}
const seen = new Set()
for (const [index, file] of ["phase-one","phase-2","phase-3","phase-4"].entries()) {
  const { catalog, links } = read(file)
  const phase = patterns.filter(p=>p.phase===index+1)
  assert.deepEqual(Object.keys(catalog).sort(), phase.map(p=>p.name).sort())
  const ids = new Set()
  for (const p of phase) {
    const expected = new Set()
    for (const [title] of p.rows) {
      const id = title.toLowerCase().replace(/['’!,%?]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/-$/,"")
      assert(!seen.has(id), "Duplicate problem ID: "+id)
      seen.add(id)
      ids.add(id)
      expected.add(id)
    }
    for (const group of catalog[p.name]) {
      const key = p.name+"/"+group.title
      assert(!checked.has(key) && guides[key]?.think?.trim(), "Missing or duplicate group guide: "+key)
      checked.add(key)
      checkTemplate(guides[key].template)
      assert(group.start.length===2 || group.start.length===3, group.title)
      for (const id of [...group.start, ...group.more]) {
        assert(expected.delete(id), p.name+" has an unknown or repeated problem: "+id)
      }
    }
    assert.equal(expected.size,0,p.name+" missing: "+[...expected].join(", "))
  }
  for (const [id, url] of Object.entries(links)) {
    assert(ids.has(id), id)
    assert(url.startsWith("https://www.geeksforgeeks.org/problems/"), url)
  }
  console.log("Phase", index+1, ids.size, "problems")
}

const syllabus = read("interview-ready")
assert.equal(syllabus.length,90)
const selected = new Set()
for(const session of syllabus){
  const guide = sessions[session.title]
  assert(guide?.think?.trim(), "Missing session guide: "+session.title)
  assert.deepEqual(Object.keys(guide.templates).sort(), [...session.ids].sort())
  for(const id of session.ids) checkTemplate(guide.templates[id])
  assert(session.title && session.topic)
  assert.equal(session.ids.length,5,session.title)
  for(const id of session.ids){
    assert(seen.has(id),"Unknown exercise: "+id)
    assert(!selected.has(id),"Duplicate in Interview Ready: "+id)
    selected.add(id)
  }
}
assert.equal(selected.size,450)
for(const p of patterns){
  let covered = false
  for(const [title,,priority] of p.rows){
    const id = title.toLowerCase().replace(/['’!,%?]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/-$/,"")
    if(selected.has(id)) covered=true
    if(priority==="important") assert(selected.has(id),"Missing important problem: "+title)
  }
  assert(covered,"Pattern not represented: "+p.name)
}
console.log("Interview Ready:",selected.size,"unique problems covering",patterns.length,"patterns")

assert.equal(checked.size, Object.keys(guides).length)
assert.equal(syllabus.length, Object.keys(sessions).length)
console.log("Study guides:",checked.size,"groups and",syllabus.length,"sessions")
