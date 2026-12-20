import { extractDrafts, validateDrafts } from './drafts.mjs'
import { t, esc, num, icon } from './ui.js'

export function capture(
  { modal, openDialog, api, account, quickNote, saveCards },
  lesson,
) {
  let source = '',
    topic = '',
    ai = false,
    available = false
  const close = `<button type="button" data-action="close">${t('Cancel', 'انصراف')}</button>`
  const sample = t(
    'Q: What does match.end() return?\nA: The index immediately after the match.\n\nQ: What does git status show?\nA: The state of the working tree and index.',
    'پرسش: متد match.end() چه مقداری برمی‌گرداند؟\nپاسخ: اندیس بلافاصله بعد از تطبیق.\n\nپرسش: دستور git status چه چیزی را نشان می‌دهد؟\nپاسخ: وضعیت درخت کاری و شاخص را نشان می‌دهد.',
  )
  function input() {
    openDialog(
      t('Cards from notes', 'ساخت کارت از یادداشت'),
      `
 <p>${t('Paste up to 12 Q&A pairs or a User: / Assistant: transcript. Wrap answer code in triple backticks.', 'حداکثر ۱۲ جفت پرسش و پاسخ یا گفت‌وگوی کاربر و دستیار را وارد کنید. کد پاسخ را بین سه بک‌تیک قرار دهید.')}</p>
 <label>${t('Topic (optional)', 'موضوع (اختیاری)')}<input name="topic" maxlength="45" dir="auto" placeholder="Python" value="${esc(topic)}"></label>
 <label>${t('Notes or conversation', 'یادداشت یا گفت‌وگو')}<textarea name="source" required maxlength="12000" rows="8" dir="auto" placeholder="${esc(sample)}">${esc(source)}</textarea></label>
 <button type="button" class="plainNote">${t('Save as a note instead', 'ذخیره به‌صورت یادداشت')}</button>
 <button type="button" class="sample">${t('Try an example', 'مشاهدهٔ نمونه')}</button>
 <label class="choice" hidden><input type="checkbox" name="ai">${t('Use Ollama for free-form notes', 'استفاده از Ollama برای متن آزاد')}</label>
 <p class="notice"></p>
 <div class="row">${close}<button class="primary">${icon('Sparkles')}${t('Preview cards', 'پیش‌نمایش کارت‌ها')}</button></div>`,
      async (fields, form) => {
        source = fields.source
        topic = fields.topic.trim()
        ai = !!fields.ai
        const error = form.querySelector('[role=alert]')
        error.textContent = ai ? t('Generating…', 'در حال ساخت…') : ''
        try {
          const cards = ai
            ? validateDrafts(
                await api('generate', { source, language: t('en', 'fa') }),
              )
            : extractDrafts(source, topic, t('Code example', 'نمونه کد'))
          if (!form.isConnected || !modal.open) return
          preview(cards.map((c) => (topic ? { ...c, topic } : c)))
        } catch {
          error.textContent = ai
            ? t(
                'No usable drafts. Check Ollama or try Q&A mode.',
                'کارتی ساخته نشد. Ollama را بررسی کنید یا از حالت پرسش و پاسخ استفاده کنید.',
              )
            : t(
                'Check the Q: and A: labels, code fences and length. Use 1–12 complete pairs.',
                'برچسب‌های پرسش و پاسخ، محدودهٔ کد و طول متن را بررسی کنید. ۱ تا ۱۲ جفت کامل وارد کنید.',
              )
        }
      },
    )
    const form = modal.querySelector('form')
    form.querySelector('.plainNote').onclick = () => {
      quickNote(null, form.elements.source.value)
      modal.querySelector('[name=topic]').value = form.elements.topic.value
    }
    const box = form.elements.ai
    function notice() {
      form.querySelector('.notice').textContent = box.checked
        ? t(
            'Your notes will be sent to this server’s Ollama model. Remove secrets first.',
            'یادداشت‌ها به مدل Ollama روی سرور فرستاده می‌شوند. ابتدا اطلاعات محرمانه را حذف کنید.',
          )
        : t(
            'Parsed in this browser. Only cards you save are added to your deck.',
            'متن در همین مرورگر پردازش می‌شود. فقط کارت‌های انتخابی ذخیره می‌شوند.',
          )
    }
    box.checked = ai
    box.onchange = notice
    notice()
    form.querySelector('.sample').onclick = () => {
      if (
        !form.elements.source.value ||
        confirm(t('Replace notes with the example?', 'نمونه جایگزین متن شود؟'))
      )
        form.elements.source.value = sample
    }
    if (available) box.parentElement.hidden = false
    else if (account)
      api('generation')
        .then((data) => {
          available = data.enabled
          box.parentElement.hidden = !available
        })
        .catch(() => {})
  }
  function preview(cards) {
    openDialog(
      t('Review drafts', 'بررسی پیش‌نویس‌ها'),
      `
 <p>${t('Check the answers and uncheck any cards you want to skip.', 'پاسخ‌ها را بررسی کنید و تیک کارت‌های اضافی را بردارید.')}</p>
 ${cards
   .map(
     (c, i) => `<fieldset>
 <legend><label class="choice"><input type="checkbox" checked>${lesson && i >= lesson.split ? t('Exercise ', 'تمرین ') + num(i + 1 - lesson.split) : t('Card ', 'کارت ') + num(i + 1)}</label></legend>
 ${['topic', 'question', 'answer', 'code'].map((k, j) => `<label>${t(['Topic', 'Question', 'Answer', 'Code'], ['موضوع', 'پرسش', 'پاسخ', 'کد'])[j]}<textarea name="${k}" dir="${k === 'code' ? 'ltr' : 'auto'}" rows="${[1, 2, 3, c.code ? 4 : 1][j]}" maxlength="${[45, 1500, 5000, 5000][j]}">${esc(c[k])}</textarea></label>`).join('')}
 </fieldset>`,
   )
   .join('')}
 <div class="row"><button type="button" class="back">${t('Back', 'بازگشت')}</button><button class="primary">${t('Save selected', 'ذخیرهٔ انتخاب‌ها')}</button></div>`,
      async (_, form) => {
        const selected = [...form.querySelectorAll('fieldset')]
          .filter((f) => f.querySelector('input').checked)
          .map((f) =>
            Object.fromEntries(
              [...f.querySelectorAll('textarea')].map((el) => [
                el.name,
                el.value,
              ]),
            ),
          )
        try {
          validateDrafts(selected)
        } catch {
          form.querySelector('[role=alert]').textContent = t(
            'Select at least one complete card.',
            'حداقل یک کارت کامل انتخاب کنید.',
          )
          return
        }
        await saveCards(
          selected.map((c) => ({
            ...c,
            id: crypto.randomUUID(),
            days: 0,
            due: 0,
          })),
        )
      },
    )
    modal.querySelector('.back').onclick = lesson?.back || input
    modal.scrollTop = 0
  }
  if (lesson) preview(lesson.cards)
  else input()
}
