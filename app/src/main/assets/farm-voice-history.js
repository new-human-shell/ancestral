const FarmVoiceHistory = (() => {
  'use strict';

  function notes(person) {
    if (!Array.isArray(person?.voiceNotes) || !person.voiceNotes.length) {
      const text = person?.voice?.guidance;
      return typeof text === 'string' && text.trim()
        ? [{id:'legacy', text:text.trim(), createdAt:null, deletedAt:null}] : [];
    }
    const result = [], seen = new Set();
    for (const note of person.voiceNotes) {
      if (!note || typeof note.id !== 'string' || !note.id || seen.has(note.id) ||
          typeof note.text !== 'string' || !note.text.trim()) continue;
      const {id, text, createdAt = null, deletedAt = null} = note;
      if (![createdAt, deletedAt].every(date => date === null ||
          (typeof date === 'string' && Number.isFinite(Date.parse(date))))) continue;
      seen.add(id);
      result.push({id, text, createdAt, deletedAt});
    }
    return result;
  }

  const active = items => items.filter(note => note.deletedAt === null);
  const ids = items => items.map(note => note.id);
  const latest = person => active(notes(person)).at(-1);
  const guidance = person => latest(person)?.text.trim() || '';
  // Only historical sets can have more than one source description.
  const combined = items => items.map(note => note.text).join('\n\n').trim();
  const key = entry => JSON.stringify([entry.noteIds, entry.lines]);

  function versions(person, items = notes(person)) {
    const snapshots = new Map();
    const byId = new Map(items.map((note, index) => [note.id, index]));
    for (const entry of Array.isArray(person?.voiceHistory) ? person.voiceHistory : []) {
      if (!Array.isArray(entry?.noteIds) || !entry.noteIds.length) continue;
      const selected = entry.noteIds.map(id => byId.get(id));
      if (!selected.every((index, i) => index !== undefined && (!i || selected[i-1] < index))) continue;
      const lines = FarmVoice.checkedLines(entry.lines);
      if (!lines) continue;
      const snapshot = {noteIds:[...entry.noteIds], lines};
      const id = key(snapshot);
      snapshots.delete(id);
      snapshots.set(id, snapshot);
    }

    // Older backups stored only the playing voice. Also recover it if history is empty.
    const current = FarmVoice.normalize(person?.voice), enabled = active(items);
    if (current && ![...snapshots.values()].some(entry => JSON.stringify(entry.lines) === JSON.stringify(current.lines))) {
      const single = enabled.find(note => note.text.trim() === current.guidance);
      const source = single ? [single] : current.guidance === combined(enabled) ? enabled : [];
      if (source.length) {
        const snapshot = {noteIds:ids(source), lines:current.lines};
        snapshots.set(key(snapshot), snapshot);
      }
    }
    return [...snapshots.values()];
  }

  function available(items, history) {
    const enabled = new Set(ids(active(items)));
    return history.filter(entry => entry.noteIds.every(id => enabled.has(id)));
  }

  function saved(items, history) {
    const last = available(items, history).at(-1);
    let voice = null;
    if (last) {
      const used = new Set(last.noteIds);
      voice = {version:1, guidance:combined(items.filter(note => used.has(note.id))), lines:last.lines};
    }
    return {voiceMode:'single', voiceNotes:items, voiceHistory:history, voice};
  }

  // Keep distinct takes from the same description. Last chosen plays first.
  function choose(items, history, entry) {
    const selected = key(entry);
    return saved(items, [...history.filter(other => key(other) !== selected), entry]);
  }

  function normalize(person) {
    const items = notes(person);
    if (!items.length && !Array.isArray(person?.voiceNotes)) return {};
    const history = versions(person, items);
    if (person.voiceMode !== 'single') {
      // 0.18.1 labeled the pre-update description "legacy" and favored the
      // largest set of notes. Prefer its original lines once, if still active.
      const playable = available(items, history);
      const original = playable.find(entry => entry.noteIds.length === 1 && entry.noteIds[0] === 'legacy');
      if (original && playable.some(entry => entry.noteIds.length > 1)) {
        return choose(items, history, original);
      }
    }
    return saved(items, history);
  }

  function add(person, text) {
    if (typeof text !== 'string' || !text.trim()) throw Error('Enter a voice note.');
    const items = notes(person);
    const note = {id:uid(), text:text.trim(), createdAt:new Date().toISOString(), deletedAt:null};
    return saved([...items, note], versions(person, items));
  }

  function toggle(person, id) {
    const items = notes(person), note = items.find(entry => entry.id === id);
    if (!note) throw Error('This voice note could not be found.');
    const history = versions(person, items);
    note.deletedAt = note.deletedAt === null ? new Date().toISOString() : null;
    return saved(items, history);
  }

  function restore(person, entry) {
    const items = notes(person), history = versions(person, items);
    const selected = available(items, history).find(other => key(other) === key(entry));
    if (!selected) throw Error('These greetings are no longer available.');
    return choose(items, history, selected);
  }

  function generated(person, candidate) {
    const items = notes(person), latest = active(items).at(-1), voice = FarmVoice.normalize(candidate);
    if (!voice || !latest || voice.guidance !== latest.text.trim()) {
      throw Error('The voice notes changed. Generate greetings again.');
    }
    return choose(items, versions(person, items), {noteIds:[latest.id], lines:voice.lines});
  }

  return {notes, versions, available, latest, guidance, normalize, add, toggle, restore, generated};
})();
