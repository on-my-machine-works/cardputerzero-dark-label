import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const source = readFileSync(new URL('../label.svg', import.meta.url), 'utf8')
export const width = 75.6
export const height = 41.5
export const bleed = 2 // mm on each side
export const paperW = width + 2 * bleed
export const paperH = height + 2 * bleed
export const n = x => Number(x.toFixed(6))
const [w, h] = source.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number)
const sx = width / w
const sy = height / h
export const scale = 'scale(' + sx + ' ' + sy + ')'
assert(source.includes('width="' + width + 'mm" height="' + height + 'mm"'))
assert(!/<(?:image|text)\b|[·•]/.test(source))

// Each named path uses absolute coordinate pairs. Keep these IDs in the source.
function path(id) {
  const tag = source.match(new RegExp('<path id="' + id + '" [^>]+/>'))?.[0]
  assert(tag, 'Missing path ' + id)
  const d = tag.match(/ d="([^"]+)"/)[1]
  assert(/^[MLCZ0-9., ]+$/.test(d), 'Use absolute M, L, C and Z in ' + id)
  const fill = tag.match(/ fill="(#[a-f0-9]{6})"/i)[1]
  return { tag, d, fill }
}

function bounds(d) {
  const pairs = Array.from(d.matchAll(/([\d.]+),([\d.]+)/g))
  const xs = pairs.map(p => +p[1])
  const ys = pairs.map(p => +p[2])
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
}

const base = path('trim')
const loops = base.d.match(/M[^M]+Z/g)
assert.equal(loops.length, 3)
assert.deepEqual(bounds(loops[0]), [0, 0, w, h])
for (const hole of loops.slice(1)) {
  const [l, t, r, b] = bounds(hole)
  assert(Math.abs((r - l) * sx - 7) < 0.001 && Math.abs((b - t) * sy - 7) < 0.001)
}

// Cut the holes first. The outside path comes last so the label stays in place.
export const contour = loops[1] + loops[2] + loops[0]
export function cutLine(color, mm) {
  return '<path id="CutContour" fill="none" stroke="' + color +
    '" stroke-width="' + n(mm / sx) + '" d="' + contour + '"/>'
}

const dx = bleed / sx
const dy = bleed / sy
const box = [-dx, -dy, w + dx * 2, h + dy * 2].map(n).join(' ')

function rect(l, t, r, b, fill) {
  return `<rect x="${n(l)}" y="${n(t)}" width="${n(r-l)}" height="${n(b-t)}" fill="${fill}"/>`
}

// Fill the holes and notches. Extend the original panels in place so each
// color crosses the cut in one continuous shape, with no joins at the edge.
const background = rect(-dx, -dy, w + dx, h + dy, base.fill)
let print = source.slice(source.indexOf(base.tag), source.indexOf('</svg>'))
  .replace(base.tag, background)
const pads = ['lan-panel', 'ir-panel', 'usb-c2-panel', 'usb-a-panel', 'usb-c1-panel',
  'cap-panel', 'cap-in', 'cap-out', 'led-status', 'led-sym', 'led-shift', 'led-fn']

// Map a coordinate on the edge to the outside of the bleed area.
function extend(v, limit, extra, corner) {
  if (v === 0 || (corner && v < limit / 2)) return -extra
  if (v === limit || corner) return limit + extra
  return v
}

const radius = 1.1 / sx + 0.001 // 1.1 mm corner radius plus rounding
for (const id of pads) {
  const { d, tag } = path(id)
  const [, t, r] = bounds(d)
  assert(t === 0 || r === w, 'Panel no longer touches the edge: ' + id)
  const edge = d.replace(/([\d.]+),([\d.]+)/g, (_, a, b) => {
    const x = Number(a)
    const y = Number(b)
    // Extend the three rounded corner panels to square page corners.
    const nearX = Math.min(x, w - x) <= radius
    const nearY = Math.min(y, h - y) <= radius
    const corner = nearX && nearY
    return n(extend(x, w, dx, corner)) + ',' + n(extend(y, h, dy, corner))
  })
  // Remove line segments and curves that collapsed to a single corner.
  .replace(/([ML])([-\d.]+,[-\d.]+)(?:L\2|C\2 \2 \2)+(?=[LCZ])/g, '$1$2')
  print = print.replace(tag, tag.replace(d, edge))
}
export const ink = print

export function svg(title, body, pageW = paperW, pageH = paperH, view = box) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pageW}mm" height="${pageH}mm" viewBox="${view}">
<title>${title}</title>
${body}
</svg>\n`
}
