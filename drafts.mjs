const limits = { topic: 45, question: 1500, answer: 5000, code: 5000 }
export function validateDrafts(items) {
  if (!Array.isArray(items) || !items.length || items.length > 12)
    throw Error('count')
  return items.map((item) => {
    const draft = {}
    for (const [key, max] of Object.entries(limits)) {
      const raw = item?.[key]
      if (
        typeof raw !== 'string' ||
        raw.length > max ||
        (!raw.trim() && key !== 'code')
      )
        throw Error('invalid')
      draft[key] = key === 'code' ? raw : raw.trim()
    }
    return draft
  })
}

const question =
  /^(?:Q|Question|User|You|پرسش|سؤال|سوال|کاربر|شما)\s*[:：]\s*(.*)$/i
const answer =
  /^(?:A|Answer|Assistant|ChatGPT|پاسخ|جواب|دستیار)\s*[:：]\s*(.*)$/i

export function extractDrafts(source, topic, codeLabel = 'Code example') {
  const items = []
  let q = [],
    a = [],
    code = [],
    inCode = false,
    responding = false,
    lang = ''
  function finish() {
    if (!q.join('').trim() && !a.length && !code.length) return
    const content = a.join('\n').trim()
    items.push({
      topic: topic.trim() || lang || 'General',
      question: q.join('\n').trim(),
      answer: content || (code.join('').trim() ? codeLabel : ''),
      code: code.join('\n'),
    })
    q = []
    a = []
    code = []
    responding = false
    lang = ''
  }
  for (const line of source.replaceAll('\r\n', '\n').split('\n')) {
    const trimmed = line.trim()
    const fence = trimmed.match(/^```([\w+#.-]*)$/)
    if (fence && !responding && q.length && /[?؟]$/.test(q.at(-1).trim()))
      responding = true
    if (fence && responding) {
      if (!inCode) {
        lang ||= fence[1]
        if (code.length) code.push('')
      }
      inCode = !inCode
      continue
    }
    if (inCode) {
      code.push(line)
      continue
    }
    const query = trimmed.match(question),
      reply = trimmed.match(answer)
    if (query) {
      finish()
      q.push(query[1])
    } else if (reply) {
      responding = true
      a.push(reply[1])
    } else if (
      !responding &&
      q.length &&
      /[?؟]$/.test(q.at(-1).trim()) &&
      trimmed
    ) {
      responding = true
      a.push(line)
    } else if (!q.length && !trimmed) continue
    else (responding ? a : q).push(line)
  }
  if (inCode) throw Error('fence')
  finish()
  return validateDrafts(items)
}
