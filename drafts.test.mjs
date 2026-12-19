import test from 'node:test'
import assert from 'node:assert/strict'
import { extractDrafts } from './drafts.mjs'
import { generate } from './generator.mjs'
test('mixed language transcript preserves code verbatim', () => {
  const [first, second] = extractDrafts(
    'User: معنی چیست؟\nAssistant: پاسخ\n```python\n  print("sample")\nQ: str\n```\nQ: Second?\nA: Another answer',
    '',
  )
  assert.equal(first.topic, 'python')
  assert.equal(first.code, '  print("sample")\nQ: str')
  assert.equal(second.answer, 'Another answer')
  assert.equal(extractDrafts('پرسش: چرا؟\nپاسخ: دلیل', 'Git')[0].answer, 'دلیل')
})
test('reject incomplete and excessive input', () => {
  for (const s of [
    'Q: incomplete',
    'Q: card\nA: text\n```js',
    'Q: one\nA: two\n'.repeat(13),
  ])
    assert.throws(() => extractDrafts(s, 'SQL'))
})
test('validate Ollama output and strip unexpected fields', async () => {
  const fake = (cards) => async (url, request) => {
    assert.equal(url, 'http://127.0.0.1:11434/api/chat')
    assert.match(JSON.parse(request.body).messages[0].content, /Persian/)
    return Response.json({ message: { content: JSON.stringify({ cards }) } })
  }
  const card = {
    topic: 'Git',
    question: 'چرا؟',
    answer: 'پاسخ',
    code: 'git status',
  }
  assert.deepEqual(
    await generate('notes', 'fa', 'test', fake([{ ...card, id: 'untrusted' }])),
    [card],
  )
  await assert.rejects(
    generate('notes', 'fa', 'test', fake([{ answer: 'invalid' }])),
  )
})
test('code-only replies remain in the highlighted code field', () => {
  const [card] = extractDrafts('Q: How?\nA:\n```python\nprint(42)\n```', '')
  assert.equal(card.code, 'print(42)')
  assert.equal(card.answer, 'Code example')
})
