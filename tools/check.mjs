import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { resolve, dirname } from 'node:path'
const root = fileURLToPath(new URL('../', import.meta.url))
const index = resolve(root, 'review/catalog.js')
const catalog = JSON.parse(readFileSync(index, 'utf8').trim().replace(/^window\.CATALOG\s*=\s*/, '').replace(/;$/, ''))
const count = { dialogue: 0, full: 0, reference: 0 }
const names = ['changfeng', 'ziling', 'wanqing', 'qiushuang']
const hashes = new Set()
assert.deepEqual(catalog.characters.map(c => c.id), names)
for (const c of catalog.characters) {
  assert.equal(c.poses.length, 18)
  for (const [i, p] of c.poses.entries()) {
    const full = i > 12
    const group = full ? 'full' : 'dialogue'
    const code = (full ? 'F' : 'D') + String(full ? i - 12 : i).padStart(2,'0')
    assert.equal(p.code, code)
    assert.equal(p.title, catalog.characters[0].poses[i].title)
    assert.ok(p.action.length && c.name && c.shoes)
    assert.equal(p.src, `../art/${c.id}/${group}/${code}.png`)
    const bytes = readFileSync(resolve(dirname(index), p.src))
    assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a')
    assert.equal(bytes.readUInt32BE(16), i ? 640 : 1254)
    assert.equal(bytes.readUInt32BE(20), full ? 1024 : i ? 640 : 1254)
    assert.equal(bytes[25], 6, 'PNG RGBA')
    hashes.add(createHash('sha256').update(bytes).digest('hex'))
    count[i ? group : 'reference']++
  }
}
assert.equal(hashes.size, 72)
assert.deepEqual(count, { dialogue: 48, full: 20, reference: 4 })
for (const file of ['art/reference.sha256','art/poses.sha256']) {
  for (const line of readFileSync(resolve(root,file),'utf8').trim().split('\n')) {
    const [expected,p] = line.split('  ')
    const actual = createHash('sha256').update(readFileSync(resolve(root,p))).digest('hex')
    assert.equal(actual, expected, p)
  }
}
console.log('檢查通過', count)
