import { t, esc, num, icon, prose, snippet } from './ui.js'
import { sampleCode, pythonLesson } from './python-lesson.mjs'
import { capture } from './capture.js'

export const learnLabel = () => t('Explain & Learn', 'توضیح و یادگیری')
export function learn(context) {
  const { modal, openDialog, api, account } = context
  let source = '',
    ai = false,
    available = false
  function input() {
    openDialog(
      learnLabel(),
      `
 <p>${t('Paste Python to explore recognized statements offline. Your code is never executed.', 'کد پایتون را وارد کنید تا دستورهای شناخته‌شده را آفلاین بررسی کنید. کد اجرا نمی‌شود.')}</p>
 <label>${t('Source code', 'کد منبع')}<textarea name="code" dir="ltr" translate="no" spellcheck="false" maxlength="5000" required rows="10" placeholder="${esc(sampleCode)}">${esc(source)}</textarea></label>
 <button type="button" class="sample" dir="ltr">${icon('CodeXml')} ${t('Try deep_get()', 'نمونهٔ deep_get()')}</button>
 <label class="choice" hidden><input name="ai" type="checkbox">${t('Use Ollama · multiple languages', 'استفاده از Ollama برای زبان‌های مختلف')}</label>
 <p class="notice"></p>
 <div class="row"><button type="button" data-action="close">${t('Cancel', 'انصراف')}</button><button class="primary">${icon('Sparkles')}${t('Explain', 'توضیح کد')}</button></div>`,
      async (fields, form) => {
        source = fields.code
        ai = !!fields.ai
        const error = form.querySelector('[role=alert]')
        if (ai)
          error.textContent = t(
            'Generating your lesson…',
            'در حال آماده‌سازی درس…',
          )
        try {
          const language = t('en', 'fa')
          const result = ai
            ? await api('explain', { source, language })
            : pythonLesson(source, language)
          if (modal.open && form.isConnected) show(result)
        } catch {
          error.textContent = ai
            ? t(
                'No lesson returned. Check the model or try a shorter snippet.',
                'درسی دریافت نشد. مدل را بررسی یا کد کوتاه‌تری وارد کنید.',
              )
            : t(
                'Could not explain this snippet offline. Try a complete Python function or use Ollama.',
                'توضیح آفلاین ممکن نبود. یک تابع کامل پایتون وارد کنید یا از Ollama استفاده کنید.',
              )
        }
      },
    )
    const form = modal.querySelector('form')
    form.querySelector('.sample').onclick = () => {
      if (
        !form.elements.code.value ||
        confirm(t('Replace the current code?', 'کد فعلی جایگزین شود؟'))
      )
        form.elements.code.value = sampleCode
    }
    const box = form.elements.ai
    function notice() {
      box.parentElement.hidden = !available
      box.checked = ai
      form.querySelector('.notice').textContent = ai
        ? t(
            'Code will be sent to the server’s Ollama model. Remove secrets first.',
            'کد به مدل Ollama سرور فرستاده می‌شود. ابتدا اطلاعات محرمانه را حذف کنید.',
          )
        : available
          ? t(
              'Local Python analysis · code stays in this browser.',
              'تحلیل محلی پایتون · کد در مرورگر باقی می‌ماند.',
            )
          : t(
              'For other languages, sign in on a server configured with Ollama.',
              'برای زبان‌های دیگر وارد حساب خود در سرور مجهز به Ollama شوید.',
            )
    }
    box.onchange = () => {
      ai = box.checked
      notice()
    }
    notice()
    if (account)
      api('generation')
        .then((data) => {
          available = data.enabled
          notice()
        })
        .catch(() => {})
  }
  function show(result) {
    const {
      summary,
      lines,
      functions,
      example,
      output,
      improvement,
      cards,
      exercises,
    } = result
    const rows = source.split('\n')
    const heading = (en, fa) => '<h3>' + t(en, fa) + '</h3>'
    openDialog(
      learnLabel(),
      `<article class="lesson">
 <small>${ai ? 'Ollama' : t('Offline · Python', 'آفلاین · Python')}</small>
 <p>${prose(summary)}</p>
 ${heading('Walkthrough', 'بررسی خط به خط')}
 ${lines.map(({ line, explanation }) => `<div class="step"><pre dir="ltr" translate="no"><span>${line}</span> <code>${esc(rows[line - 1])}</code></pre><p>${prose(explanation)}</p></div>`).join('')}
 ${functions.length ? heading('Functions', 'توابع') : ''}
 ${functions.map((f) => `<p><bdi dir="ltr"><strong>${esc(f.name)}</strong></bdi> · ${prose(f.explanation)}</p>`).join('')}
 ${heading('Worked example', 'مثال کاربردی')}
 ${snippet({ code: example, topic: cards[0].topic, id: 'example' })}
 <p>${prose(output)}</p>
 ${heading('Suggested improvement', 'پیشنهاد بهبود')}
 <p>${prose(improvement)}</p>
 ${heading('Practice', 'تمرین')}
 ${exercises.map((c) => `<details><summary>${prose(c.question)}</summary><p>${prose(c.answer)}</p>${c.code ? '<pre dir="ltr" translate="no">' + esc(c.code) + '</pre>' : ''}</details>`).join('')}
 </article>
 <div class="row lessonActions"><button type="button" class="back">${t('Edit code', 'ویرایش کد')}</button>
 <button class="primary">${t('Review drafts', 'بررسی کارت‌ها')} (${num(cards.length + exercises.length)})</button></div>`,
      () =>
        capture(context, {
          cards: [...cards, ...exercises],
          split: cards.length,
          back: () => show(result),
        }),
    )
    modal.querySelector('.back').onclick = input
    modal.scrollTop = 0
  }
  input()
}
