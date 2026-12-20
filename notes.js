import { makeNote, blocks } from './notes.mjs'
import { esc, prose, snippet, icon, t } from './ui.js'

export const notesLabel = () => t('Notes', 'یادداشت‌ها')
export const noteButton = () =>
  `<button data-action="note" class="capture">${icon('NotebookPen')}${t('Save note', 'ذخیرهٔ یادداشت')}</button>`
function inline(text) {
  return text
    .split(/(`[^`\n]+`)/g)
    .map((part, i) =>
      i % 2
        ? `<code dir="ltr" translate="no">${esc(part.slice(1, -1))}</code>`
        : prose(part),
    )
    .join('')
}
export function noteBody(c) {
  return (
    '<article class="noteBody">' +
    blocks(c.answer)
      .map(({ language, content }) => {
        if (language !== null)
          return snippet({ topic: language, code: content, id: c.id })
        const tag = /^#{1,6}\s/.test(content) ? 'h3' : 'p'
        return `<${tag} dir="auto">${inline(content.replace(/^#{1,6}\s+/, ''))}</${tag}>`
      })
      .join('') +
    '</article>'
  )
}
export function showNotes(app, items, query, onQuery) {
  const find = t('Search notes', 'جست‌وجوی یادداشت‌ها')
  app.innerHTML = `<div class="row heading"><h1>${notesLabel()}</h1>${noteButton()}</div>
 <label class="search">${icon('Search')}<input type="search" dir="auto" aria-label="${find}" placeholder="${find}"></label>
 <div id="results"></div>`
  const input = app.querySelector('input')
  input.value = query
  function list() {
    onQuery(input.value)
    const matches = items.filter((c) =>
      (c.topic + ' ' + c.answer)
        .toLowerCase()
        .includes(input.value.toLowerCase()),
    )
    app.querySelector('#results').innerHTML =
      matches
        .map(
          (
            c,
          ) => `<details data-card="${c.id}"><summary><small dir="auto">${c.topic === 'Notes' ? t('Note', 'یادداشت') : esc(c.topic)}</small><strong dir="auto">${prose(c.question)}</strong>${icon('ChevronDown')}</summary>
 <div class="body"></div><div class="actions">
 <button data-action="from-note" data-id="${c.id}">${icon('Plus')}${t('Make a card', 'ساخت کارت')}</button>
 <button data-action="note" data-id="${c.id}">${t('Edit', 'ویرایش')}</button>
 <button data-action="delete" data-id="${c.id}">${t('Delete', 'حذف')}</button></div></details>`,
        )
        .join('') ||
      `<p class="empty">${items.length ? t('No matching notes.', 'یادداشتی پیدا نشد.') : t('Paste a passage here with Ctrl+V or use Save note. You can make cards later.', 'با Ctrl+V متن را اینجا بچسبانید یا «ذخیرهٔ یادداشت» را بزنید. بعداً می‌توانید کارت بسازید.')}</p>`
    app.querySelectorAll('details').forEach(
      (el, i) =>
        (el.ontoggle = () => {
          const body = el.querySelector('.body')
          if (el.open && !body.hasChildNodes())
            body.innerHTML = noteBody(matches[i])
        }),
    )
  }
  input.oninput = list
  list()
}
export function noteEditor(openDialog, commit, item, pasted = '') {
  openDialog(
    item ? t('Edit note', 'ویرایش یادداشت') : t('Save note', 'ذخیرهٔ یادداشت'),
    `
 <label>${t('Paste anything you want to remember', 'متنی را که می‌خواهید به خاطر بسپارید اینجا بچسبانید')}<textarea name="raw" dir="auto" autofocus required rows="10" placeholder="${t('Text, Markdown, code or diagrams…', 'متن، مارک‌داون، کد یا نمودار…')}"></textarea></label>
 <label>${t('Topic (optional)', 'موضوع (اختیاری)')}<input name="topic" dir="auto" maxlength="45" placeholder="Kafka"></label>
 <div class="row"><button type="button" data-action="close">${t('Cancel', 'انصراف')}</button>
 <button class="primary">${t('Save', 'ذخیره')} <kbd dir="ltr">${navigator.platform.startsWith('Mac') ? '⌘' : 'Ctrl'} ↵</kbd></button></div>`,
    async ({ raw, topic }, form) => {
      if (!raw.trim()) {
        form.querySelector('[role=alert]').textContent = t(
          'Paste some text first.',
          'ابتدا متن را وارد کنید.',
        )
        return
      }
      await commit(makeNote(raw, topic, item?.id ?? crypto.randomUUID()))
    },
  )
  const form = document.querySelector('dialog form')
  form.elements.raw.value = item?.answer ?? pasted
  form.elements.topic.value = item && item.topic !== 'Notes' ? item.topic : ''
  form.elements.raw.focus()
  form.onkeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.isComposing) {
      e.preventDefault()
      form.requestSubmit()
    }
  }
}
