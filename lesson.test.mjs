import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleCode, pythonLesson } from './python-lesson.mjs'
import { explain } from './generator.mjs'
test('nested lookup lesson covers each line, imports, edge cases and exercises', () => {
  const lesson = pythonLesson(sampleCode, 'en')
  assert.deepEqual(
    lesson.lines.map((l) => l.line),
    [1, 2, 3, 4, 5, 6],
  )
  assert.match(lesson.lines[2].explanation, /empty path/)
  assert.match(lesson.improvement, /KeyError/)
  assert.match(lesson.example, /from operator import getitem/)
  assert.equal(lesson.exercises.length, 2)
  const fa = pythonLesson(sampleCode, 'fa')
  assert.match(fa.summary, /تودرتو/)
  assert.equal(fa.example, lesson.example)
})
test('other snippets use their own function names and ignore code in comments', () => {
  const result = pythonLesson(
    'def total(xs):\n    # return reduce(getitem, path, data)\n    return sum(xs)',
    'en',
  )
  assert.equal(result.functions[0].name, 'sum')
  assert.match(result.summary, /total/)
  assert.doesNotMatch(result.summary, /lookup/)
  assert.throws(() => pythonLesson('def :', 'en'))
})
test('AI explanation rejects invalid line numbers and preserves language choice', async () => {
  const data = pythonLesson(sampleCode, 'fa')
  const mock = async (url, params) => {
    assert.match(JSON.parse(params.body).messages[0].content, /Persian/)
    return Response.json({ message: { content: JSON.stringify(data) } })
  }
  assert.deepEqual(await explain(sampleCode, 'fa', 'model', mock), data)
  data.lines[0].line = 999
  await assert.rejects(explain(sampleCode, 'fa', 'model', mock))
})
