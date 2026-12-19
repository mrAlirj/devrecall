import { build } from 'esbuild'
import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
mkdirSync('dist', { recursive: true })
const files = [
  'index.html',
  'style.css',
  'deck.svg',
  'icon.svg',
  'icon192.png',
  'icon512.png',
  'app.webmanifest',
]
for (const file of files) copyFileSync(file, 'dist/' + file)
for (const [font, subset] of [
  ['roboto', 'latin'],
  ['vazirmatn', 'arabic'],
]) {
  copyFileSync(
    'node_modules/@fontsource-variable/' +
      font +
      '/files/' +
      font +
      '-' +
      subset +
      '-wght-normal.woff2',
    'dist/' + font + '.woff2',
  )
  files.push(font + '.woff2')
}
writeFileSync(
  'dist/NOTICE.txt',
  [
    'highlight.js',
    '@lezer/python',
    '@lezer/common',
    '@lezer/lr',
    '@lezer/highlight',
    'lucide',
    '@fontsource-variable/roboto',
    '@fontsource-variable/vazirmatn',
  ]
    .map(
      (name) =>
        name + '\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'),
    )
    .join('\n\n'),
)
await build({
  entryPoints: ['app.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'dist/app.js',
})
files.push('app.js')
const hash = createHash('sha256')
for (const file of [...files, '../sw.js'])
  hash.update(readFileSync('dist/' + file))
writeFileSync(
  'dist/sw.js',
  readFileSync('sw.js', 'utf8')
    .replace('VERSION', hash.digest('hex').slice(0, 12))
    .replace('FILES', JSON.stringify(['./', ...files])),
)
