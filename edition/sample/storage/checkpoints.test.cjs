const test = require('node:test');
const assert = require('node:assert/strict');
const {read,write} = require('./checkpoints.js');
const valid = x => Number.isInteger(x.day);
const store = () => ({
  getItem(k) { return this[k] ?? null; },
  setItem(k, v) { this[k] = v; }
});
test('legacy save, backup, duplicate writes and recovery', () => {
  const s = store();
  s.r = '{"day":2}';
  assert.equal(read(s,'r',valid).day, 2);
  for(let i=0;i<2;i++) assert.ok(write(s,'r',{day:3},valid));
  assert.equal(read(s,'r',valid).day, 3);
  for (const bad of ['{','[]','{"day":"3"}']) {
    s.r = bad;
    assert.equal(read(s,'r',valid).day, 2);
  }
  assert.ok(write(s,'r',{day:4},valid));
  assert.equal(s['r:bak'],'{"day":2}');
});
test('first save, validation and storage errors', () => {
  const s = store();
  assert.equal(read(s,'r'),null);
  assert.ok(write(s,'r',{day:1},valid));
  assert.equal(s['r:bak'],s.r);
  assert.equal(write(s,'r',{},valid),false);
  s.setItem = () => {throw Error('quota')};
  assert.equal(write(s,'r',{day:2},valid),false);
  assert.equal(read(s,'r',valid).day,1);
  s.getItem = s.setItem;
  assert.equal(read(s,'r',valid),null);
  assert.equal(write(s,'r',{day:4}),false);
});
