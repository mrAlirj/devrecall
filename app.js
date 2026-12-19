import { starter, schedule, parseDeck } from './deck.mjs'

const $ = (selector) => document.querySelector(selector)
const app = $('#app'),
  dialog = $('dialog'),
  form = $('form')
const key = 'devrecall.v1'
let saved = localStorage.getItem(key)
let cards = saved ? parseDeck(saved) : starter()
let page = 'home',
  queue = [],
  total,
  editing,
  search = '',
  filter = ''
const esc = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const topics = () => [...new Set(cards.map((c) => c.topic))].sort()
const due = () =>
  cards.filter((c) => c.due <= Date.now()).sort((a, b) => a.due - b.due)
const date = (time) =>
  new Date(time).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
const options = () =>
  topics()
    .map((t) => `<option value="${esc(t)}">${esc(t)}</option>`)
    .join('')

function save(next) {
  try {
    if (localStorage.getItem(key) !== saved) throw Error()
    const json = JSON.stringify(next)
    localStorage.setItem(key, json)
    saved = json
    cards = next
    return true
  } catch {
    alert(
      'Could not save. Check browser storage or reload if another tab changed your deck.',
    )
    return false
  }
}

function home() {
  const count = due().length
  const next = Math.min(...cards.map((c) => c.due))
  app.innerHTML = `<div class="bar"><h1>Today</h1><span>${new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span></div>
  <section class="hero">
  <small>DAILY REVIEW</small>
  <h2>${count ? count + (count === 1 ? ' card ready' : ' cards ready') : cards.length ? 'All caught up' : 'Your first card'}</h2>
  <p>${count ? 'Recall the answer, then check your work.' : cards.length ? 'Next review · ' + date(next) : 'Save something you learned today.'}</p>
  <button data-action="${count ? 'start' : 'add'}">${count ? 'Start review →' : 'Add card ＋'}</button>
  </section>
  <div class="bar"><h2>Topics</h2><button data-action="library">View library →</button></div>
  <div class="grid">${topics()
    .map((t, i) => {
      const group = cards.filter((c) => c.topic === t)
      const n = group.filter((c) => c.due <= Date.now()).length
      return `<button class="topic" data-action="topic" data-topic="${esc(t)}"><b>${esc(t.slice(0, 2))}</b><strong>${esc(t)}</strong><span>${n} due · ${group.length} total</span></button>`
    })
    .join('')}</div>`
}

function list() {
  $('#results').innerHTML =
    cards
      .filter(
        (c) =>
          (!filter || filter === c.topic) &&
          [c.topic, c.question, c.answer, c.code]
            .join(' ')
            .toLowerCase()
            .includes(search.toLowerCase()),
      )
      .map(
        (
          c,
        ) => `<details><summary><small>${esc(c.topic)}</small> ${esc(c.question)}</summary>
    ${answer(c)}<div class="bar"><span>${c.due <= Date.now() ? 'Due now' : date(c.due)}</span>
    <div><button data-action="edit" data-id="${c.id}">Edit</button>
    <button data-action="delete" data-id="${c.id}">Delete</button></div></div></details>`,
      )
      .join('') || '<p>No matching cards.</p>'
}

function library() {
  if (!topics().includes(filter)) filter = ''
  app.innerHTML = `<h1>Library</h1><div class="bar"><input type="search" aria-label="Search cards" placeholder="Search cards…" value="${esc(search)}">
  <select aria-label="Filter by topic"><option value="">All topics</option>${options()}</select></div><div id="results"></div>`
  $('select').value = filter
  $('select').onchange = (e) => {
    filter = e.target.value
    list()
  }
  $('[type=search]').oninput = (e) => {
    search = e.target.value
    list()
  }
  list()
}

function answer(c) {
  return `<p>${esc(c.answer)}</p>${c.code ? '<pre><code>' + esc(c.code) + '</code></pre>' : ''}`
}

function review(show = false) {
  const c = queue[0]
  if (!c) return render('home')
  app.innerHTML = `<div class="bar"><h2>Review · ${total - queue.length + 1} / ${total}</h2><button data-action="home">End session</button></div>
  <section class="card"><small>${esc(c.topic)}</small><h2>${esc(c.question)}</h2>
  ${
    show
      ? answer(c) +
        '<div class="ratings">' +
        ['Forgot', 'Hard', 'Good', 'Easy']
          .map((label, i) => {
            const days = schedule(c, i).days
            return `<button data-action="rate" data-id="${i}">${label}<span>${days ? days + 'd' : '10 min'}</span></button>`
          })
          .join('') +
        '</div>'
      : '<button class="primary" data-action="reveal">Show answer</button>'
  }</section>`
}

function render(view = page) {
  page = view
  document
    .querySelectorAll('nav button')
    .forEach((b) => b.classList.toggle('active', b.dataset.action === view))
  if (view === 'home') home()
  else if (view === 'library') library()
  else review()
}

document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-action]')
  if (!button) return
  const { action, id, topic } = button.dataset
  const c = cards.find((item) => item.id === id)
  switch (action) {
    case 'home':
      render('home')
      break
    case 'topic':
    case 'library':
      filter = topic || ''
      search = ''
      render('library')
      break
    case 'start':
      queue = due()
      total = queue.length
      render('review')
      break
    case 'reveal':
      review(true)
      break
    case 'rate':
      if (
        save(
          cards.map((item) =>
            item === queue[0] ? schedule(item, Number(id)) : item,
          ),
        )
      ) {
        queue.shift()
        review()
      }
      break
    case 'add':
    case 'edit':
      editing = c
      $('#editorTitle').textContent = c ? 'Edit card' : 'Add card'
      $('#topics').innerHTML = options()
      for (const k of ['topic', 'question', 'answer', 'code'])
        form.elements[k].value =
          c?.[k] ?? (k === 'topic' && page === 'library' ? filter : '')
      dialog.showModal()
      break
    case 'cancel':
      dialog.close()
      break
    case 'delete':
      if (
        confirm('Delete this card and its schedule?') &&
        save(cards.filter((item) => item !== c))
      )
        render()
      break
    case 'export': {
      const link = document.createElement('a')
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(cards, null, 2)], {
          type: 'application/json',
        }),
      )
      link.download = 'devrecall.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
      break
    }
    case 'import':
      $('#file').click()
  }
})
form.onsubmit = (e) => {
  e.preventDefault()
  const fields = Object.fromEntries(new FormData(form))
  for (const k of ['topic', 'question', 'answer']) {
    fields[k] = fields[k].trim()
    if (!fields[k]) return form.elements[k].focus()
  }
  const next = editing
    ? cards.map((c) => (c === editing ? { ...c, ...fields } : c))
    : [{ ...fields, id: crypto.randomUUID(), due: 0, days: 0 }, ...cards]
  if (save(next)) {
    dialog.close()
    if (page !== 'review') {
      search = ''
      filter = ''
      render()
    }
  }
}
$('#file').onchange = async (e) => {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  try {
    const deck = parseDeck(await file.text())
    if (
      confirm(
        'Replace the entire local deck with ' +
          deck.length +
          ' imported cards?',
      ) &&
      save(deck)
    )
      render('home')
  } catch {
    alert('Invalid DevRecall backup. Your deck is unchanged.')
  }
}
render()
setInterval(() => {
  if (page === 'home' && !dialog.open) home()
}, 30000)
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js')
