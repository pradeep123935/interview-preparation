import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

function read(file) {
  return JSON.parse(readFileSync(new URL("../app/practice/"+file+".json", import.meta.url), "utf8"))
}
const patterns = read("patterns")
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
