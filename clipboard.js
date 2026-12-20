// Convert only familiar document structures to text. Never mount clipboard HTML.
export function readPaste(data) {
  const plain = data?.getData('text/plain') || ''
  const html = data?.getData('text/html')
  if (!html || /^`{3}/m.test(plain)) return plain
  const template = document.createElement('template')
  template.innerHTML = html
  const root = template.content
  root
    .querySelectorAll(
      'script,style,svg,button,iframe,object,template,[hidden],[aria-hidden=true]',
    )
    .forEach((n) => n.remove())
  if (!root.querySelector('pre,code')) return plain
  const children = (n) => Array.from(n.childNodes, visit).join('')
  function visit(n) {
    if (n.nodeType === 3) return n.data
    if (n.nodeType !== 1) return ''
    if (n.tagName === 'BR') return '\n'
    if (
      n.tagName === 'PRE' ||
      (n.tagName === 'CODE' && n.textContent.includes('\n'))
    ) {
      const code = n.querySelector('code') || n
      const tag = [code, n, n.parentElement]
        .filter(Boolean)
        .map(
          (el) =>
            el.dataset.language ||
            el.dataset.lang ||
            el.className.match(/(?:language|lang)-([\w+#.-]+)/i)?.[1],
        )
        .find(Boolean)
      const language = tag && /^[\w+#.-]+$/.test(tag) ? tag : ''
      code.querySelectorAll('br').forEach((br) => br.replaceWith('\n'))
      let text = code.textContent.replace(/\n$/, '')
      if (code === n && n.tagName === 'PRE')
        text = text.replace(
          /^(?:python|javascript|sql|text|bash)\s*\n(?=.+)/i,
          '',
        )
      const fence = '`'.repeat(
        Math.max(
          3,
          ...Array.from(text.matchAll(/^`+/gm), (m) => m[0].length + 1),
        ),
      )
      return '\n\n' + fence + language + '\n' + text + '\n' + fence + '\n\n'
    }
    if (n.tagName === 'CODE') return '`' + n.textContent + '`'
    const content = children(n)
    if (/^H[1-6]$/.test(n.tagName))
      return '\n\n' + '#'.repeat(Number(n.tagName[1])) + ' ' + content + '\n\n'
    if (n.tagName === 'LI') return '\n- ' + content.trim() + '\n'
    if (n.tagName === 'STRONG') return '**' + content + '**'
    if (['DIV', 'P', 'SECTION', 'ARTICLE', 'BLOCKQUOTE'].includes(n.tagName))
      return '\n' + content + '\n'
    return content
  }
  return children(root).trim() || plain
}
