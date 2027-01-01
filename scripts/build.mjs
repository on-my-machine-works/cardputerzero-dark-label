import { mkdirSync, writeFileSync } from 'node:fs'
import { svg, ink, cutLine } from './artwork.mjs'
import { sheet, a4Cut } from './sheet.mjs'
import { pdf } from './pdf.mjs'

const dir = new URL('../dist/', import.meta.url)
mkdirSync(dir, { recursive: true })
const out = name => new URL(name, dir)

for (const [name, body, title] of [
  ['print', ink, 'CardputerZero rear label with bleed'],
  ['cut', cutLine('#ff00a0', 0.03), 'CardputerZero cut path only']
]) {
  const data = svg(title, body)
  writeFileSync(out(name + '.svg'), data)
  pdf(out(name + '.pdf'), data, true)
}
writeFileSync(out('a4-cut.svg'), a4Cut)
pdf(out('a4.pdf'), sheet())
