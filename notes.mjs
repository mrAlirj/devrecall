// Keep notes compatible with existing deck backups and older account servers.
// A distant due date also keeps older clients from scheduling them.
export const isNote = (item) => item.kind === 'note'
export function makeNote(raw, topic, id) {
  if (!raw.trim()) throw Error('empty')
  const first = raw
    .trim()
    .split(/\r?\n/, 1)[0]
    .replace(/^#{1,6}\s+/, '')
    .replaceAll('`', '')
    .trim()
  const question = Array.from(first || '…')
    .slice(0, 100)
    .join('')
  return {
    kind: 'note',
    id,
    topic: topic.trim() || 'Notes',
    question,
    answer: raw,
    code: '',
    days: 0,
    due: 8640000000000000,
  }
}
export function blocks(raw) {
  const result = []
  let buffer = [],
    language = null
  function flush() {
    const content = buffer.join('\n')
    if (language !== null || content.trim()) result.push({ language, content })
    buffer = []
  }
  for (const line of raw.split(/\r?\n/)) {
    if (language !== null) {
      if (/^\s*```\s*$/.test(line)) {
        flush()
        language = null
      } else buffer.push(line)
      continue
    }
    const start = line.match(/^\s*```([\w+.#-]*)\s*$/)
    if (start) {
      flush()
      language = start[1] || 'text'
    } else if (!line.trim()) flush()
    else if (/^#{1,6}\s/.test(line)) {
      flush()
      buffer.push(line)
      flush()
    } else buffer.push(line)
  }
  flush()
  return result
}
