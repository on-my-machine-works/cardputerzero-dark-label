import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { width, height, bleed, n } from './artwork.mjs'

// Cairo PDF 1.4 writes a single plain xref table. Add page boxes to this
// specific one-page export only. Reject other formats instead of guessing.
function pageBoxes(bytes) {
  const pdf = bytes.toString('latin1')
  const xref = Number(pdf.match(/startxref\s+(\d+)\s+%%EOF\s*$/)?.[1])
  assert(pdf.startsWith('%PDF-1.4') && pdf.startsWith('xref\n0 ', xref), 'Expected Cairo PDF 1.4')
  const pages = [...pdf.matchAll(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/g)]
  assert.equal(pages.length, 1)
  const [page] = pages
  const pt = mm => n(mm * 72 / 25.4)
  const margin = pt(bleed)
  assert(Math.abs(+page[1] - pt(width + bleed * 2)) < 0.001)
  assert(Math.abs(+page[2] - pt(height + bleed * 2)) < 0.001)
  const boxes = `/BleedBox [0 0 ${page[1]} ${page[2]}]
   /TrimBox [${margin} ${margin} ${pt(width + bleed)} ${pt(height + bleed)}]
   `
  const objects = pdf.slice(0, page.index) + boxes + pdf.slice(page.index, xref)
  const table = pdf.slice(xref).replace(/^(\d{10}) 00000 n/gm, (_, offset) => {
    const updated = +offset < page.index ? +offset : +offset + boxes.length
    assert(/^\d+ 0 obj/.test(objects.slice(updated, updated + 24)))
    return String(updated).padStart(10, '0') + ' 00000 n'
  }).replace(/startxref\s+\d+/, 'startxref\n' + objects.length)
  return Buffer.from(objects + table, 'latin1')
}

export function pdf(file, svg, single = false) {
  const bytes = execFileSync('rsvg-convert', ['--format', 'pdf1.4'], {
    input: svg,
    maxBuffer: 16 * 1024 * 1024,
    // Keep the same timestamp across builds unless the caller sets it.
    env: { ...process.env, TZ: 'UTC', SOURCE_DATE_EPOCH: process.env.SOURCE_DATE_EPOCH || '1798761600' }
  })
  writeFileSync(file, single ? pageBoxes(bytes) : bytes)
}
