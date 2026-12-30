'use strict';
const Checkpoints = (() => {
  function decode(raw, validate) {
    try {
      const data = JSON.parse(raw);
      return data && typeof data === 'object' && !Array.isArray(data) &&
        (!validate || validate(data)) ? data : null;
    } catch {
      return null;
    }
  }

  function read(storage, key, validate) {
    for (const slot of [key, key + ':bak']) {
      try {
        const data = decode(storage.getItem(slot), validate);
        if (data) return data;
      } catch { /* A read may be blocked even when storage is exposed. */ }
    }
    return null;
  }

  function write(storage, key, state, validate) {
    try {
      const raw = JSON.stringify(state);
      if (!decode(raw, validate)) return false;
      const old = storage.getItem(key);
      const backup = key + ':bak';
      if (decode(old, validate)) {
        if (old === raw && decode(storage.getItem(backup), validate)) return true;
        storage.setItem(backup, old);
      } else if (!decode(storage.getItem(backup), validate)) {
        // First save is playable even if there is only space for one copy.
        storage.setItem(key, raw);
        try { storage.setItem(backup, raw); } catch { /* Primary is committed. */ }
        return true;
      }
      storage.setItem(key, raw);
      return true;
    } catch {
      return false;
    }
  }

  return { read, write };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Checkpoints;
