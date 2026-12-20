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
const label =
  /^(python|py|javascript|js|typescript|ts|bash|shell|sql|json|java|cpp|html|xml|css|text|plaintext)$/i
export function infer(line) {
  const s = line.trim()
  if (/[─│┤├┐└┘┌┼►]|[-=]{2,}>/.test(s)) return 'text'
  if (
    /^(?:async\s+)?(?:def|class)\s+\w+.*:|^(?:from\s+[\w.]+\s+import|import\s+[\w.]+$|return\s+|print\(|if\s+.+:$|for\s+.+:$)/.test(
      s,
    )
  )
    return 'python'
  if (
    /^(?:["'][^"']+["']\s*:\s*|[\w.]+\s*=\s*).*(?:self\.|\.get\(|True\b|False\b|None\b)/.test(
      s,
    )
  )
    return 'python'
  if (/^(?:const |let |var |function |console\.log\()/.test(s))
    return 'javascript'
  if (
    /^(?:select\s+.+\s+from\b|insert into |update .+ set |create table |delete from )/i.test(
      s,
    )
  )
    return 'sql'
  if (
    /^(?:git (?:push|add|status|checkout|clone|commit|pull|log|branch|diff)|docker (?:run|compose|build|ps)|pip3? install|npm (?:run|install|ci)|curl |sudo |kubectl |python3? -)/.test(
      s,
    ) &&
    !/[^\x00-\x7f]/.test(s) &&
    !/[.?!]$/.test(s)
  )
    return 'bash'
  if (/^"[^"]+"\s*:\s*|^\{\s*"/.test(s)) return 'json'
  if (/^[\w.]+\s*=\s*[^=]|^[\w.]+\(.*\);?$/.test(s)) return 'auto'
  return null
}
export function blocks(raw) {
  const lines = raw.split(/\r?\n/)
  const result = []
  let group = null
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i],
      s = line.trim()
    if (!s) {
      group = null
      continue
    }
    const fence = s.match(/^(`{3,}|~{3,})\s*([\w+.#-]*)$/)
    if (fence) {
      const body = []
      while (++i < lines.length && lines[i].trim() !== fence[1])
        body.push(lines[i])
      result.push({ language: fence[2] || 'auto', content: body.join('\n') })
      group = null
      continue
    }
    if (/^#{1,6}\s/.test(s)) {
      result.push({ language: null, content: s })
      group = null
      continue
    }
    let lang = infer(line)
    if (label.test(s)) {
      let j = i + 1
      while (
        j < lines.length &&
        (!lines[j].trim() || /^(copy code|کپی کد)$/i.test(lines[j].trim()))
      )
        j++
      if (
        j < lines.length &&
        (infer(lines[j]) || /^[{[<#]/.test(lines[j].trim()))
      ) {
        group = { language: s.toLowerCase(), lines: [lines[j]], explicit: true }
        result.push(group)
        i = j
        continue
      }
    }
    if (
      group?.language &&
      (group.explicit ||
        lang === 'auto' ||
        /^\s|^[}\])]|^(?:else|except|finally|try)\b/.test(line)) &&
      !/^[\u0600-\u06ff]/.test(s)
    )
      lang = group.language
    if (!group || group.language !== lang) {
      group = { language: lang, lines: [] }
      result.push(group)
    }
    group.lines.push(line)
  }
  return result.map((b) =>
    b.lines ? { language: b.language, content: b.lines.join('\n') } : b,
  )
}
