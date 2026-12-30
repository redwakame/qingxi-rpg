'use strict';

const bound = value => Math.max(0, Math.min(20, Number(value) || 0));

function score(p) {
  return 3 * bound(p.close) + 2 * bound(p.trust);
}

// Keep all ties at the cutoff so the player can make the final choice.
function ranked(people, limit) {
  const sorted = [...people].sort((a, b) => score(b) - score(a));
  if (sorted.length <= limit) return sorted;
  const cutoff = score(sorted[limit - 1]);
  return sorted.filter(p => score(p) >= cutoff);
}

function candidates(team) {
  return ranked(team.filter(p => bound(p.close) >= 8 && bound(p.trust) >= 8 &&
    p.mutual >= 2 && p.wish && !p.declined && !p.breach), 2);
}

function departure(team) {
  return ranked(team.filter(p => p.urgent && p.volunteer), 1);
}

if (typeof module !== 'undefined') module.exports = { score, candidates, departure };

// 出航前核對各處的引路人與替手。途中換班另由劇情處理。
function crossing(rows = [], flags = {}) {
  const slots = ['上游', '支流', '河口', '交界'];
  const latest = new Map();
  for (const row of rows) {
    const id = String(row?.id ?? '').trim();
    if (id) latest.set(id, row);
  }
  const active = [...latest.values()].filter(r => r.yes === true &&
    r.practiced === true && slots.includes(r.slot) && ['人', '妖'].includes(r.kind));
  const missing = ['stopTheft', 'returnPath', 'firstSeal'].filter(k => flags[k] !== true);
  for (const slot of slots) {
    if (active.filter(r => r.slot === slot).length < 2) missing.push(slot);
  }
  for (const kind of ['人', '妖']) {
    if (!active.some(r => r.kind === kind)) missing.push(kind);
  }
  return { ready: missing.length === 0, missing };
}

if (typeof module !== 'undefined') module.exports.crossing = crossing;
