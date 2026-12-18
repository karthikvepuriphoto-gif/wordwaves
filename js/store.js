// Saves progress in this browser (localStorage). Grown-ups can also save a backup file.
import { migrate, newState } from './engine.js';

export const KEY = 'wordwaves.v1';

export function load(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(KEY);
    return raw ? migrate(JSON.parse(raw)) : newState();
  } catch { return newState(); }
}

export function save(state, storage = globalThis.localStorage) {
  try { storage?.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}

export function exportBackup(state) {
  return JSON.stringify({ app: 'WordWaves', savedAt: new Date().toISOString(), state }, null, 1);
}

export function importBackup(text) {
  const data = JSON.parse(text);
  if (!data || data.app !== 'WordWaves' || !data.state) throw new Error('This is not a WordWaves backup file.');
  return migrate(data.state);
}

// Ask the browser to keep our data (helps on iPad, where Safari can clear site data).
export function askPersist() {
  try { navigator.storage?.persist?.(); } catch {}
}
