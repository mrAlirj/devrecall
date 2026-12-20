import {
  Sparkles,
  NotebookPen,
  Sun,
  Moon,
  BookOpen,
  CalendarDays,
  Plus,
  UserRound,
  ArrowRight,
  ArrowLeft,
  Download,
  Upload,
  CodeXml,
  GitBranch,
  Database,
  Layers,
  MessagesSquare,
  Search,
  Check,
  Copy,
  LogOut,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Globe,
  Play,
  SquareTerminal,
  X,
} from 'lucide'
import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import bash from 'highlight.js/lib/languages/bash'
import sql from 'highlight.js/lib/languages/sql'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import json from 'highlight.js/lib/languages/json'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'
import java from 'highlight.js/lib/languages/java'
import cpp from 'highlight.js/lib/languages/cpp'
import { starter } from './deck.mjs'

const icons = {
  Sparkles,
  NotebookPen,
  Sun,
  Moon,
  BookOpen,
  CalendarDays,
  Plus,
  UserRound,
  ArrowRight,
  ArrowLeft,
  Download,
  Upload,
  CodeXml,
  GitBranch,
  Database,
  Layers,
  MessagesSquare,
  Search,
  Check,
  Copy,
  LogOut,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Globe,
  Play,
  SquareTerminal,
  X,
}
export const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
  icons[name]
    .map(
      ([tag, props]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(props)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('') +
  '</svg>'
const languages = {
  python,
  bash,
  sql,
  javascript,
  typescript,
  json,
  css,
  xml,
  java,
  cpp,
}
for (const [k, v] of Object.entries(languages)) hljs.registerLanguage(k, v)
export let fa = localStorage.language === 'fa'
export const t = (en, ir) => (fa ? ir : en)
export const num = (n) => n.toLocaleString(t('en', 'fa'))
export const esc = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export function language(value) {
  fa = value === 'fa'
  localStorage.language = t('en', 'fa')
  document.documentElement.lang = localStorage.language
  document.documentElement.dir = t('ltr', 'rtl')
  document.title = t(
    'DevRecall · Developer flashcards',
    'DevRecall · فلش‌کارت برنامه‌نویسی',
  )
}
const persian = [
  [
    'چطور یک شیء JSON را از داخل HTML بخوانیم؟',
    'اولین نویسهٔ مقدار JSON را پیدا کنید. تابع raw_decode یک مقدار و اندیس بلافاصله بعد از آن را برمی‌گرداند. عبارت منظم زیر فاصله‌های بعد از علامت مساوی را هم در نظر می‌گیرد.',
  ],
  [
    'متد match.end() چه مقداری برمی‌گرداند؟',
    'اندیس بلافاصله بعد از آخرین نویسهٔ منطبق با عبارت منظم را برمی‌گرداند. با این اندیس می‌توانید پیشوند را حذف کنید.',
  ],
  [
    'چطور در yt-dlp کوکی‌های Netscape را از حافظه بخوانیم؟',
    'متن خروجی را با StringIO به یک جریان متنی قابل نوشتن تبدیل کنید و آن را به cookiefile بدهید. اطلاعات نشست را در کارت‌ها یا گزارش‌ها ذخیره نکنید.',
  ],
  [
    'چطور شاخهٔ فعلی را منتشر و upstream آن را تنظیم کنیم؟',
    'با گزینهٔ ‎-u‎، شاخهٔ فعلی را به مخزن راه دور بفرستید. در دفعات بعد، Git از شاخهٔ بالادستی ثبت‌شده استفاده می‌کند.',
  ],
  [
    'چطور بفهمیم یک شاخه در مخزن راه دور وجود دارد؟',
    'فهرست شاخه‌ها را مستقیماً از مخزن راه دور بگیرید. اگر دستور موفق باشد و خروجی خالی باشد، شاخه‌ای با این نام پیدا نشده است.',
  ],
  [
    'اگر پیام را با requeue=True و nack رد کنیم چه اتفاقی می‌افتد؟',
    'پیام برای تحویل دوباره به صف برمی‌گردد. شکست مداوم ممکن است باعث تکرار سریع پردازش شود.',
  ],
  [
    'مصرف‌کننده چه زمانی باید دریافت پیام را تأیید کند؟',
    'پس از پردازش موفق و ذخیرهٔ پایدار تغییرات. اگر تأییدیه گم شد، پردازش مجدد پیام باید بی‌خطر باشد.',
  ],
  [
    'چرا عبارت WHERE value != NULL مقدارهای غیرتهی را پیدا نمی‌کند؟',
    'نتیجهٔ مقایسهٔ معمولی با NULL نامعلوم است. برای یافتن مقدارهای غیرتهی از IS NOT NULL استفاده کنید.',
  ],
]
const defaults = starter()
export function display(c) {
  const i = Number(c.id),
    original = defaults[i]
  if (!fa || !original || original.id !== c.id || original.topic !== c.topic)
    return c
  return {
    ...c,
    question: c.question === original.question ? persian[i][0] : c.question,
    answer: c.answer === original.answer ? persian[i][1] : c.answer,
  }
}
export const prose = (s) =>
  s
    .split(
      /(WHERE value != NULL|IS NOT NULL|requeue=True|[A-Za-z_][\w.-]*(?:\([\w., :[\]'"]*\)|\[[\w.'"]+\])?)/g,
    )
    .map((part, i) =>
      i % 2
        ? '<bdi dir="ltr" translate="no">' + esc(part) + '</bdi>'
        : esc(part),
    )
    .join('')
export function snippet(c) {
  if (!c.code) return ''
  let lang = c.topic.toLowerCase().trim()
  if (['shell', 'git', 'terminal'].includes(lang)) lang = 'bash'
  if (!hljs.getLanguage(lang)) lang = undefined
  const out = ['text', 'plaintext', 'txt'].includes(c.topic.toLowerCase())
    ? { language: 'text', value: esc(c.code) }
    : lang
      ? hljs.highlight(c.code, { language: lang })
      : hljs.highlightAuto(c.code)
  const value =
    out.language === 'text'
      ? out.value.replace(/[─│┤├┐└┘┌┼►]+/g, '<span class="wire">$&</span>')
      : out.value
          .replace(/^(git)(?= )/gm, '<span class="hljs-built_in">git</span>')
          .replace(
            /(^|\s)(--?[a-zA-Z-]+)(?=\s)/g,
            '$1<span class="hljs-attr">$2</span>',
          )
  return `<div class="snippet" data-format="${out.language === 'text' ? 'text' : 'code'}" dir="ltr"><div class="row"><small>${esc(out.language || 'text')}</small><button type="button" aria-label="${t('Copy code', 'کپی کد')}" data-action="copy" data-id="${c.id}">${icon('Copy')}</button></div><pre><code translate="no" lang="en" dir="ltr">${value}</code></pre></div>`
}
