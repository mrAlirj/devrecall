import test from 'node:test'
import assert from 'node:assert/strict'
import { starter, schedule, parseDeck } from './deck.mjs'

test('a missed card returns in ten minutes and resets its interval', () => {
  const learned = schedule(starter()[0], 3, 0)
  const missed = schedule(learned, 0, 1000)
  assert.equal(missed.due, 601000)
  assert.equal(missed.days, 0)
})

test('successful reviews grow intervals up to one year', () => {
  let card = starter()[0]
  for (const days of [2, 5, 13, 33, 83, 208, 365, 365]) {
    const next = schedule(card, 2, card.due)
    assert.equal(next.days, days)
    assert.ok(next.due > card.due)
    card = next
  }
})

test('backups preserve schedules and reject duplicate IDs and invalid dates', () => {
  const deck = starter()
  deck[0] = schedule(deck[0], 1)
  assert.deepEqual(parseDeck(JSON.stringify(deck)), deck)
  assert.throws(() => parseDeck(JSON.stringify([...deck, deck[0]])))
  assert.throws(() => parseDeck(JSON.stringify([{ ...deck[0], due: -1 }])))
})
