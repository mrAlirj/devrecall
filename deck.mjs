const examples = [
  [
    'Python',
    'How do you parse one JSON object embedded in HTML?',
    'Find the first character of the JSON value. raw_decode reads one value and returns it with the index immediately after it. The regex below consumes whitespace after the equals sign.',
    String.raw`import json, re
html = 'config = {"id": 42}; more text'
match = re.search(r'config\s*=\s*', html)
if match:
    data, _ = json.JSONDecoder().raw_decode(html, match.end())`,
  ],
  [
    'Python',
    'What does match.end() return?',
    'The index just after the last character matched by a regular expression. You can use it to slice off a prefix.',
    'remaining = text[match.end():]',
  ],
  [
    'Python',
    'How can yt-dlp read a Netscape cookie export held in memory?',
    'Wrap the exported text in a writable text stream and pass it as cookiefile. Keep session data out of flashcards and logs.',
    'from io import StringIO\nopts = {"cookiefile": StringIO(cookie_text)}',
  ],
  [
    'Git',
    'How do you publish your current branch and set its upstream?',
    'Push HEAD to the remote with the upstream flag. Future pushes can use the tracking branch.',
    'git push -u origin HEAD',
  ],
  [
    'Git',
    'How can you check whether a branch exists on the remote?',
    'Query remote branch references directly. An empty successful result means there was no matching branch.',
    'git ls-remote --heads origin my-feature',
  ],
  [
    'RabbitMQ',
    'What happens when you nack a message with requeue=True?',
    'The broker puts the message back on the queue for redelivery. Repeated failures can cause a tight retry loop.',
  ],
  [
    'RabbitMQ',
    'When should a consumer acknowledge a message?',
    'After processing succeeds and necessary writes are durable. Make repeated processing safe in case the acknowledgement is lost.',
  ],
  [
    'SQL',
    'Why does WHERE value != NULL fail to find non-null rows?',
    'Ordinary comparisons with NULL produce unknown. Use IS NOT NULL to test for a value.',
    'SELECT id FROM items WHERE value IS NOT NULL;',
  ],
]

export function starter() {
  return examples.map(([topic, question, answer, code = ''], i) => ({
    id: String(i),
    topic,
    question,
    answer,
    code,
    due: 0,
    days: 0,
  }))
}

export function schedule(card, rating, now = Date.now()) {
  const days = [
    0,
    Math.max(1, Math.ceil(card.days * 1.2)),
    Math.max(2, Math.round(card.days * 2.5)),
    Math.max(4, card.days * 4),
  ][rating]
  const due = new Date(now)
  if (days) due.setDate(due.getDate() + Math.min(days, 365))
  else due.setTime(now + 600000)
  return { ...card, days: Math.min(days, 365), due: due.getTime() }
}

export function parseDeck(text) {
  const cards = JSON.parse(text)
  const ids = new Set()
  if (!Array.isArray(cards)) throw Error('Expected a list')
  for (const card of cards) {
    if (
      !card ||
      !['topic', 'question', 'answer', 'id'].every(
        (k) => typeof card[k] === 'string' && card[k].trim(),
      ) ||
      typeof card.code !== 'string' ||
      !/^[a-zA-Z0-9-]+$/.test(card.id) ||
      ids.has(card.id) ||
      !Number.isSafeInteger(card.due) ||
      card.due < 0 ||
      card.due > 8.64e15 ||
      !Number.isInteger(card.days) ||
      card.days < 0 ||
      card.days > 365
    )
      throw Error('Invalid card')
    ids.add(card.id)
  }
  return cards
}
