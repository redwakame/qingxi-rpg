'use strict'
// Use Node.js 18 or later. The two archived HTML files are left untouched.
const fs = require('node:fs')
const path = require('node:path')
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8')
const json = file => JSON.parse(read(file))
const webp = file => 'data:image/webp;base64,' + fs.readFileSync(path.join(__dirname, file)).toString('base64')
const grid = json('grid.json')
const img = webp('town.webp')
const out = path.join(__dirname, '..', 'dist')
const chunks = {
  grid: {
    GRID: JSON.stringify(grid),
    MASKS: JSON.stringify(json('grid-masks.json')),
    OLD: JSON.stringify(json('previous-grid.json')),
    IMG: JSON.stringify(img),
    ORIGINAL: read('previous-tiles.json')
  },
  walk: {
    TOWN: JSON.stringify(img),
    HERO: JSON.stringify(webp('trial-hero.webp')),
    ZONES: JSON.stringify(json('foreground.json')),
    DOORS: JSON.stringify(grid.doors.map(({x,y,name,hinge})=>({x,y,name,hinge}))),
    GROUND: read('ground.js'),
    BEHAVIOR: read('walk.js')
  }
}
fs.mkdirSync(out,{recursive:true})
for (const [key, values] of Object.entries(chunks)) {
  const pending = new Set(Object.keys(values))
  const html = read(key+'.html.in').replace(/\/\*([A-Z]+)\*\//g, (_, field) => {
    if (!pending.delete(field)) throw Error('Unexpected field '+field)
    return values[field]
  })
  if (pending.size) throw Error('Missing fields '+Array.from(pending).join(', '))
  const file = 'linhai-'+key+'.html'
  fs.writeFileSync(path.join(out,file), html)
  console.log('dist/'+file)
}
