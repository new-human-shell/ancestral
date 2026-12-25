const FarmVoiceHistory = (() => {
  'use strict';

  function notes(person) {
    if (!Array.isArray(person?.voiceNotes)) {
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
  const combined = items => items.map(note => note.text).join('\n\n');
  const ids = items => items.map(note => note.id);
  const guidance = person => combined(active(notes(person)));

  function versions(person, items = notes(person)) {
    const snapshots = new Map();
    const byId = new Map(items.map((note, index) => [note.id, {note, index}]));
    for (const entry of Array.isArray(person?.voiceHistory) ? person.voiceHistory : []) {
      if (!Array.isArray(entry?.noteIds) || !entry.noteIds.length) continue;
      const selected = entry.noteIds.map(id => byId.get(id));
      if (!selected.every((row, i) => row && (!i || selected[i - 1].index < row.index))) continue;
      const lines = FarmVoice.checkedLines(entry.lines);
      if (!lines) continue;
      const key = JSON.stringify(entry.noteIds);
      snapshots.delete(key);
      snapshots.set(key, {noteIds:[...entry.noteIds], lines});
    }

    // The old backup format stored only the active voice.
    if (!Array.isArray(person?.voiceHistory)) {
      const current = FarmVoice.normalize(person?.voice), enabled = active(items);
      if (current && current.guidance === combined(enabled).trim()) {
        const noteIds = ids(enabled);
        snapshots.set(JSON.stringify(noteIds), {noteIds, lines:current.lines});
      }
    }
    return [...snapshots.values()];
  }

  function matchingVoice(items, history) {
    const enabled = new Set(ids(active(items)));
    let best = null;
    for (const entry of history) {
      if ((!best || entry.noteIds.length >= best.noteIds.length) &&
          entry.noteIds.every(id => enabled.has(id))) best = entry;
    }
    if (!best) return null;
    const used = new Set(best.noteIds);
    return {version:1, guidance:combined(items.filter(note => used.has(note.id))).trim(), lines:best.lines};
  }

  function normalize(person) {
    const voiceNotes = notes(person);
    if (!voiceNotes.length && !Array.isArray(person?.voiceNotes)) return {};
    const voiceHistory = versions(person, voiceNotes);
    const voice = matchingVoice(voiceNotes, voiceHistory);
    return {voiceNotes, voiceHistory, ...(voice ? {voice} : {})};
  }

  function add(person, text) {
    if (typeof text !== 'string' || !text.trim()) throw Error('Enter a voice note.');
    const items = notes(person);
    const note = {id:uid(), text:text.trim(), createdAt:new Date().toISOString(), deletedAt:null};
    return {voiceNotes:[...items, note], voiceHistory:versions(person, items)};
  }

  function toggle(person, id) {
    const items = notes(person), note = items.find(entry => entry.id === id);
    if (!note) throw Error('This voice note could not be found.');
    const voiceHistory = versions(person, items);
    note.deletedAt = note.deletedAt === null ? new Date().toISOString() : null;
    return {voiceNotes:items, voiceHistory, voice:matchingVoice(items, voiceHistory)};
  }

  function generated(person, candidate) {
    const items = notes(person), enabled = active(items), voice = FarmVoice.normalize(candidate);
    if (!voice || !enabled.length || voice.guidance !== combined(enabled).trim()) {
      throw Error('The voice notes changed. Generate greetings again.');
    }
    const noteIds = ids(enabled), key = JSON.stringify(noteIds);
    const history = versions(person, items).filter(entry => JSON.stringify(entry.noteIds) !== key);
    return {voiceNotes:items, voiceHistory:[...history, {noteIds, lines:voice.lines}], voice};
  }

  return {notes, versions, guidance, normalize, add, toggle, generated};
})();
