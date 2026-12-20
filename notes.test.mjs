import test from 'node:test'
import assert from 'node:assert/strict'
import { makeNote, blocks, isNote } from './notes.mjs'
import { parseDeck, starter } from './deck.mjs'

test('raw notes round-trip alongside cards without entering the review queue', () => {
  const raw = '\n## تنظیم `timeout`\n\nمتن\n\n'
  const note = makeNote(raw, '', 'sample')
  const [copy, ...cards] = parseDeck(JSON.stringify([note, ...starter()]))
  assert.equal(copy.answer, raw)
  assert.equal(copy.question, 'تنظیم timeout')
  assert.ok(isNote(copy))
  assert.ok(!cards.some(isNote))
  assert.ok(copy.due > Date.now())
  assert.throws(() => makeNote('  ', '', 'empty'))
})
test('keeps fenced Python and text diagrams separate with indentation intact', () => {
  const raw =
    'توضیح\n```python\n  x = 1\n```\n\n```text\n a ┐\n b ┘\n```\n\nmore\n```text\n  c'
  assert.deepEqual(
    blocks(raw).filter((b) => b.language),
    [
      { language: 'python', content: '  x = 1' },
      { language: 'text', content: ' a ┐\n b ┘' },
      { language: 'text', content: '  c' },
    ],
  )
})
test('plain chat snippets and diagrams render without rewriting the source', () => {
  const raw =
    'تنظیم\n"timeout": self.configs.get("delay", 10)\nتوضیح\nA ─┐\nB ─┘\n\nPython\nCopy code\nprint(42)\n\nDone.'
  assert.deepEqual(
    blocks(raw).map((b) => b.language),
    [null, 'python', null, 'text', 'python', null],
  )
  assert.equal(blocks(raw)[3].content, 'A ─┐\nB ─┘')
  assert.equal(makeNote(raw, '', 'test').answer, raw)
})
test('keeps fenced prose literal, including nested backticks', () => {
  assert.deepEqual(blocks('~~~~text\n```\nprint(42)\n```\n~~~~'), [
    { language: 'text', content: '```\nprint(42)\n```' },
  ])
})
