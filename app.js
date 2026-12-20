import { readPaste } from './clipboard.js'
import { isNote } from './notes.mjs'
import {
  noteButton,
  notesLabel,
  noteEditor,
  showNotes,
  noteBody,
} from './notes.js'
import { learn, learnLabel } from './lesson.js'
import { capture } from './capture.js'
import { starter, schedule, parseDeck } from './deck.mjs'
import {
  icon,
  language,
  fa,
  t,
  num,
  esc,
  prose,
  display,
  snippet,
} from './ui.js'

const $ = (s) => document.querySelector(s)
const app = $('#app'),
  modal = $('dialog'),
  key = 'devrecall.v1'
let saved,
  cards,
  account,
  revision,
  page = 'home',
  queue = [],
  total,
  revealed = false,
  search = '',
  filter = '',
  busy = false
const studyCards = () => cards.filter((c) => !isNote(c))
const topics = () => [...new Set(studyCards().map((c) => c.topic))].sort()
const due = () =>
  studyCards()
    .filter((c) => c.due <= Date.now())
    .sort((a, b) => a.due - b.due)
const date = (time) =>
  new Date(time).toLocaleString(t('en', 'fa'), {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
const options = () =>
  topics()
    .map((topic) => `<option value="${esc(topic)}">${esc(topic)}</option>`)
    .join('')
const arrow = () => icon(t('ArrowRight', 'ArrowLeft'))
const dark = () => document.documentElement.dataset.theme === 'dark'
const add = () => t('Add card', 'افزودن کارت')
const libraryLabel = () => t('Library', 'کتابخانه')
const signIn = () => t('Sign in', 'ورود')
const register = () => t('Create account', 'ساخت حساب')
const cancel = () =>
  `<button type="button" data-action="close">${t('Cancel', 'انصراف')}</button>`
const offline = () =>
  t(
    'Could not reach the server. Check your connection.',
    'اتصال به سرور برقرار نشد. اینترنت را بررسی کنید.',
  )
const retry = () =>
  t(
    'Changes could not be saved. Check your connection or reload to get the latest deck.',
    'تغییرات ذخیره نشد. اتصال را بررسی کنید یا برای دریافت آخرین نسخه صفحه را دوباره بارگذاری کنید.',
  )
function guest() {
  account = null
  saved = localStorage.getItem(key)
  cards = saved ? parseDeck(saved) : starter()
}
function signedIn(data) {
  account = data.name
  revision = data.revision
  cards = parseDeck(JSON.stringify(data.deck))
}
async function api(path, body, method = 'POST') {
  const response = await fetch(
    './api/' + path,
    body
      ? {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
      : {},
  )
  if (!response.ok) throw Error(String(response.status))
  return response.json()
}
async function save(next) {
  if (busy) return false
  busy = true
  try {
    if (account) {
      revision = (
        await api('deck', { name: account, revision, deck: next }, 'PUT')
      ).revision
    } else {
      if (localStorage.getItem(key) !== saved) throw Error()
      const json = JSON.stringify(next)
      localStorage.setItem(key, json)
      saved = json
    }
    cards = next
    return true
  } catch {
    alert(retry())
    return false
  } finally {
    busy = false
  }
}

function chrome() {
  const themeLabel = dark()
    ? t('Light mode', 'حالت روشن')
    : t('Dark mode', 'حالت تیره')
  const user = account ? esc(account) : signIn()
  $('meta[name=theme-color]').content = dark() ? '#141318' : '#fdf8ff'
  $('header').innerHTML = `<div class="wrap row top">
 <button class="brand" data-action="home" dir="ltr"><img src="icon.svg" width="36" alt="">DevRecall</button>
 <nav><button data-action="home">${icon('CalendarDays')}${t('Today', 'امروز')}</button><button data-action="library">${icon('BookOpen')}${libraryLabel()}</button><button data-action="notes">${icon('NotebookPen')}${notesLabel()}</button></nav>
 <div class="row tools"><button data-action="lang" title="${t('Switch to Persian', 'تغییر به انگلیسی')}">${icon('Globe')}${t('فارسی', 'EN')}</button>
 <button data-action="theme" title="${themeLabel}" aria-label="${themeLabel}">${icon(dark() ? 'Sun' : 'Moon')}</button>
 <button data-action="account" class="user" aria-label="${user}">${icon('UserRound')}<span>${user}</span></button>
 <button data-action="add" class="primary" aria-label="${add()}">${icon('Plus')}<span>${add()}</span></button></div></div>`
  $('footer').innerHTML =
    `<span>${account ? t('Signed in as ', 'حساب کاربری ') + esc(account) : t('Guest · Saved on this device', 'مهمان · ذخیره روی این دستگاه')}</span><button data-action="export">${icon('Download')}${t('Export', 'خروجی')}</button><button data-action="import">${icon('Upload')}${t('Import', 'ورود فایل')}</button>`
  document
    .querySelectorAll('nav button')
    .forEach((b) => b.classList.toggle('active', b.dataset.action === page))
}
const learnButton = () =>
  `<button class="capture" data-action="learn">${icon('CodeXml')}${learnLabel()}</button>`
const captureButton = () =>
  `<button class="capture" data-action="capture">${icon('Sparkles')}${t('Generate cards', 'تولید کارت')}</button>`
function home() {
  const n = due().length
  const next = studyCards().reduce((m, c) => Math.min(c.due, m), Infinity)
  app.innerHTML = `<div class="row heading"><h1>${t('Today', 'امروز')}</h1><span>${new Date().toLocaleDateString(t('en', 'fa'), { weekday: 'long', month: 'long', day: 'numeric' })}</span></div>
 <section class="hero"><small>${t('Daily review', 'مرور روزانه')}</small>
 <h2>${n ? num(n) + t(n === 1 ? ' card ready' : ' cards ready', ' کارت آمادهٔ مرور') : studyCards().length ? t('All caught up', 'مرور کامل شد') : t('Your first card', 'اولین کارت شما')}</h2>
 <p>${n ? t('Recall the answer, then check your work.', 'پاسخ را به یاد بیاورید و بعد آن را بررسی کنید.') : studyCards().length ? t('Next review · ', 'مرور بعدی · ') + date(next) : t('Save something you learned today.', 'نکته‌ای از آموخته‌های امروز را ذخیره کنید.')}</p>
 <button class="primary" data-action="${n ? 'start' : 'add'}">${n ? t('Start review', 'شروع مرور') : add()}${arrow()}</button>${learnButton()}</section>
 <div class="row section"><h2>${t('Topics', 'موضوع‌ها')}</h2><div class="actions">${noteButton()}${captureButton()}<button data-action="library">${t('View library', 'مشاهدهٔ کتابخانه')}${arrow()}</button></div></div>
 <div class="grid">${topics()
   .map((topic) => {
     const group = studyCards().filter((c) => c.topic === topic)
     const count = group.filter((c) => c.due <= Date.now()).length
     const glyph =
       new Map([
         ['Python', 'CodeXml'],
         ['Git', 'GitBranch'],
         ['SQL', 'Database'],
         ['RabbitMQ', 'MessagesSquare'],
       ]).get(topic) || 'Layers'
     return `<button class="topic" data-action="topic" data-topic="${esc(topic)}"><div class="row"><i>${icon(glyph)}</i>${icon(t('ChevronRight', 'ChevronLeft'))}</div><strong dir="auto">${esc(topic)}</strong><span>${num(count)}${t(' due · ', ' برای مرور · ')}${num(group.length)}${t(' total', ' کارت')}</span></button>`
   })
   .join('')}</div>`
}
function answer(c) {
  return `<p dir="auto">${prose(display(c).answer)}</p>${snippet(c)}`
}
function list() {
  $('#results').innerHTML =
    studyCards()
      .filter(
        (c) =>
          (!filter || filter === c.topic) &&
          [c.topic, display(c).question, display(c).answer, c.code]
            .join(' ')
            .toLowerCase()
            .includes(search.toLowerCase()),
      )
      .map(
        (c) =>
          `<details data-card="${c.id}"><summary><small dir="auto">${esc(c.topic)}</small><strong dir="auto">${prose(display(c).question)}</strong>${icon('ChevronDown')}</summary>
 ${answer(c)}<div class="row"><span>${c.due <= Date.now() ? t('Due now', 'آمادهٔ مرور') : date(c.due)}</span>
 <div><button data-action="edit" data-id="${c.id}">${t('Edit', 'ویرایش')}</button>
 <button data-action="delete" data-id="${c.id}">${t('Delete', 'حذف')}</button></div></div></details>`,
      )
      .join('') || '<p>' + t('No matching cards.', 'کارتی پیدا نشد.') + '</p>'
}
function library() {
  if (!topics().includes(filter)) filter = ''
  const find = t('Search cards', 'جست‌وجوی کارت‌ها')
  app.innerHTML = `<div class="heading row"><h1>${libraryLabel()}</h1><div class="actions">${learnButton()}${captureButton()}</div></div><div class="row filters"><label class="search">${icon('Search')}<input type="search" dir="auto" aria-label="${find}" placeholder="${find}" value="${esc(search)}"></label>
 <select aria-label="${t('Filter by topic', 'انتخاب موضوع')}"><option value="">${t('All topics', 'همهٔ موضوع‌ها')}</option>${options()}</select></div><div id="results"></div>`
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
function review() {
  const c = queue[0]
  if (!c) return render('home')
  app.innerHTML = `<div class="row section"><h2>${t('Review', 'مرور')} · ${num(total - queue.length + 1)} ${t('of', 'از')} ${num(total)}</h2><button data-action="home">${t('End session', 'پایان مرور')}</button></div>
 <progress max="${total}" value="${total - queue.length + 1}"></progress>
 <section class="card"><small dir="auto">${esc(c.topic)}</small><h2 dir="auto">${prose(display(c).question)}</h2>
 ${
   revealed
     ? answer(c) +
       '<div class="ratings">' +
       t(
         ['Forgot', 'Hard', 'Good', 'Easy'],
         ['یادم نبود', 'سخت', 'خوب', 'آسان'],
       )
         .map((label, i) => {
           const days = schedule(c, i).days
           return `<button data-action="rate" data-id="${i}">${label}<span>${days ? num(days) + t('d', ' روز') : t('10 min', '۱۰ دقیقه')}</span></button>`
         })
         .join('') +
       '</div>'
     : `<button class="primary" data-action="reveal">${t('Show answer', 'نمایش پاسخ')}</button>`
 }</section>`
}
function render(view = page) {
  page = view
  chrome()
  if (view === 'home') home()
  else if (view === 'library') library()
  else if (view === 'notes')
    showNotes(app, cards.filter(isNote), search, (value) => (search = value))
  else review()
}
function openDialog(title, content, submit) {
  modal.innerHTML = `<form><h2 id="dialogTitle">${title}</h2>${content}<p role="alert"></p></form>`
  const form = $('form')
  form.onsubmit = async (e) => {
    e.preventDefault()
    if (form.inert) return
    form.inert = true
    try {
      await submit(Object.fromEntries(new FormData(form)), form)
    } finally {
      form.inert = false
    }
  }
  modal.showModal()
}
function editor(c, reference) {
  const visible = c ? display(c) : null
  openDialog(
    c ? t('Edit card', 'ویرایش کارت') : add(),
    `
 ${reference ? '<div class="reference">' + noteBody(reference) + '</div>' : ''}
 <label>${t('Topic', 'موضوع')}<input name="topic" dir="auto" required maxlength="45" list="topics" placeholder="Python"></label>
 <datalist id="topics">${options()}</datalist>
 <label>${t('Question', 'پرسش')}<textarea name="question" dir="auto" required rows="2" maxlength="1500"></textarea></label>
 <label>${t('Answer', 'پاسخ')}<textarea name="answer" dir="auto" required rows="3" maxlength="5000"></textarea></label>
 <label>${t('Code example (optional)', 'نمونه کد (اختیاری)')}<textarea name="code" dir="ltr" translate="no" spellcheck="false" rows="3" maxlength="5000"></textarea></label>
 <div class="row">${cancel()}<button class="primary">${t('Save card', 'ذخیرهٔ کارت')}</button></div>`,
    async (fields, form) => {
      for (const k of ['topic', 'question', 'answer']) {
        fields[k] = fields[k].trim()
        if (!fields[k]) {
          form.querySelector('[role=alert]').textContent = t(
            'Fill in all required fields.',
            'همهٔ فیلدهای الزامی را پر کنید.',
          )
          return
        }
        if (c && fields[k] === visible[k]) fields[k] = c[k]
      }
      const next = c
        ? cards.map((item) => (item === c ? { ...c, ...fields } : item))
        : [{ ...fields, id: crypto.randomUUID(), due: 0, days: 0 }, ...cards]
      if (await save(next)) {
        modal.close()
        if (page !== 'review') {
          search = ''
          filter = ''
          render()
        }
      }
    },
  )
  for (const k of ['topic', 'question', 'answer', 'code'])
    $('form').elements[k].value =
      visible?.[k] ??
      (k === 'topic' && reference && reference.topic !== 'Notes'
        ? reference.topic
        : k === 'topic' && page === 'library'
          ? filter
          : '')
}
function auth(create = false) {
  if (account)
    return openDialog(
      esc(account),
      `<p>${t('Your cards are saved to this account.', 'کارت‌ها در این حساب ذخیره شده‌اند.')}</p><div class="row">${cancel()}<button class="primary">${icon('LogOut')}${t('Sign out', 'خروج')}</button></div>`,
      async () => {
        try {
          await api('logout', {})
          guest()
          reset()
        } catch {
          $('[role=alert]').textContent = offline()
        }
      },
    )
  const title = create ? register() : signIn()
  openDialog(
    title,
    `<p>${t('Account cards are saved on the server. Guest cards stay on this device.', 'کارت‌های حساب روی سرور ذخیره می‌شوند. کارت‌های مهمان روی این دستگاه می‌مانند.')}</p>
 <label>${t('Username', 'نام کاربری')}<input required name="name" dir="auto" autocomplete="username" minlength="3" maxlength="32"></label>
 <label>${t('Password', 'گذرواژه')}<input required name="password" dir="ltr" autocomplete="${create ? 'new-password' : 'current-password'}" type="password" minlength="12" maxlength="128"></label>
 <p>${t('Use 3–32 letters, numbers, underscores or hyphens for your username and at least 12 characters for your password.', 'نام کاربری باید ۳ تا ۳۲ نویسه شامل حرف، عدد، زیرخط یا خط تیره و گذرواژه دست‌کم ۱۲ نویسه باشد.')}</p>
 <div class="row">${cancel()}<button class="primary">${title}</button></div>
 <button type="button" data-action="${create ? 'login' : 'register'}">${create ? signIn() : register()}</button>`,
    async (fields) => {
      try {
        signedIn(await api(create ? 'register' : 'login', fields))
        reset()
      } catch (err) {
        $('[role=alert]').textContent =
          {
            400: t(
              'Invalid username or password format.',
              'قالب نام کاربری یا گذرواژه معتبر نیست.',
            ),
            401: t(
              'Incorrect username or password.',
              'نام کاربری یا گذرواژه نادرست است.',
            ),
            409: t(
              'Username already taken.',
              'این نام کاربری قبلاً ثبت شده است.',
            ),
            429: t(
              'Too many attempts. Try later.',
              'تعداد تلاش‌ها زیاد است. بعداً دوباره امتحان کنید.',
            ),
          }[err.message] || offline()
      }
    },
  )
}
const tabs =
  typeof BroadcastChannel === 'function'
    ? new BroadcastChannel('devrecall-auth')
    : null
if (tabs) tabs.onmessage = () => location.reload()
modal.onclose = () => {
  if (!modal.open) modal.replaceChildren()
}
function reset() {
  tabs?.postMessage('session')
  modal.close()
  queue = []
  filter = search = ''
  render('home')
}
function quickNote(item, raw) {
  noteEditor(
    openDialog,
    async (note) => {
      const next = item
        ? cards.map((c) => (c === item ? note : c))
        : [note, ...cards]
      if (!(await save(next))) return
      modal.close()
      if (page === 'notes') {
        search = ''
        render()
        if (item)
          document.querySelector('[data-card="' + item.id + '"]').open = true
      }
      const status = document.createElement('div')
      status.className = 'toast'
      status.setAttribute('role', 'status')
      status.textContent = t('Saved to Notes', 'در یادداشت‌ها ذخیره شد')
      document.querySelector('.toast')?.remove()
      document.body.append(status)
      setTimeout(() => status.remove(), 2600)
    },
    item,
    raw,
  )
}
document.addEventListener('paste', (e) => {
  if (
    busy ||
    modal.open ||
    e.target.closest('input,textarea,[contenteditable]')
  )
    return
  const raw = readPaste(e.clipboardData)
  if (raw?.trim()) {
    e.preventDefault()
    quickNote(null, raw)
  }
})
document.addEventListener('click', async (e) => {
  const button = e.target.closest('[data-action]')
  if (!button || busy) return
  const { action, id, topic } = button.dataset
  const c = cards.find((item) => item.id === id)
  switch (action) {
    case 'notes':
      search = filter = ''
      render('notes')
      break
    case 'note':
      quickNote(c)
      break
    case 'from-note':
      editor(null, c)
      break
    case 'learn':
    case 'capture':
      ;(action === 'learn' ? learn : capture)({
        modal,
        openDialog,
        api,
        account,
        quickNote,
        saveCards: async (drafts) => {
          if (await save([...drafts, ...cards])) {
            modal.close()
            filter = search = ''
            render('library')
          }
        },
      })
      break
    case 'lang': {
      const opened = [...document.querySelectorAll('details[open]')].map(
        (d) => d.dataset.card,
      )
      language(t('fa', 'en'))
      render()
      document
        .querySelectorAll('details')
        .forEach((d) => (d.open = opened.includes(d.dataset.card)))
      break
    }
    case 'theme':
      document.documentElement.dataset.theme = localStorage.theme = dark()
        ? 'light'
        : 'dark'
      chrome()
      break
    case 'account':
    case 'login':
    case 'register':
      auth(action === 'register')
      break
    case 'close':
      modal.close()
      break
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
      revealed = false
      render('review')
      break
    case 'reveal':
      revealed = true
      review()
      break
    case 'rate':
      if (
        await save(
          cards.map((item) =>
            item === queue[0] ? schedule(item, Number(id)) : item,
          ),
        )
      ) {
        queue.shift()
        revealed = false
        review()
      }
      break
    case 'copy':
      try {
        await navigator.clipboard.writeText(
          button.closest('.snippet').querySelector('code').textContent,
        )
        button.innerHTML = icon('Check')
        setTimeout(() => (button.innerHTML = icon('Copy')), 1500)
      } catch {
        alert(
          t('Select and copy the code manually.', 'کد را انتخاب و کپی کنید.'),
        )
      }
      break
    case 'add':
    case 'edit':
      editor(c)
      break
    case 'delete':
      if (
        confirm(
          isNote(c)
            ? t('Delete this note?', 'این یادداشت حذف شود؟')
            : t(
                'Delete this card and its schedule?',
                'این کارت و برنامهٔ مرور آن حذف شود؟',
              ),
        ) &&
        (await save(cards.filter((item) => item !== c)))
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
$('#file').onchange = async (e) => {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  try {
    const deck = parseDeck(await file.text())
    if (
      confirm(
        t(
          'Replace all cards and notes with ' +
            deck.length +
            ' imported items?',
          'همهٔ کارت‌ها و یادداشت‌ها با ' +
            num(deck.length) +
            ' مورد واردشده جایگزین شوند؟',
        ),
      ) &&
      (await save(deck))
    )
      reset()
  } catch {
    alert(t('Invalid DevRecall backup.', 'فایل پشتیبان معتبر نیست.'))
  }
}
language(localStorage.language)
document.documentElement.dataset.theme =
  localStorage.theme ||
  (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
guest()
try {
  const data = await api('session')
  if (data.name) signedIn(data)
} catch {
  /* Offline visitors can still review their guest deck. */
}
render()
setInterval(() => {
  if (page === 'home' && !modal.open) home()
}, 30000)
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js')
