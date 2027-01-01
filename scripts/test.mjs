import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { bleed, width, height, paperW, paperH, contour } from './artwork.mjs'

const dir = fileURLToPath(new URL('../dist/', import.meta.url))
const run = (tool,...args) => execFileSync(tool,args,{cwd:dir,maxBuffer:16*1024*1024})
const svg = file => readFileSync(dir+file,'utf8')
assert.equal(svg('cut.svg').split(contour).length, 2)
assert.equal(svg('a4-cut.svg').split(contour).length, 3)
assert(!svg('print.svg').includes('CutContour'))

function box(file, name, expected) {
  const info = run('pdfinfo','-box',file).toString()
  const coords = info.match(new RegExp('^'+name+': +(.+)$','m'))[1].split(/\s+/).map(Number)
  assert.equal(coords.length,4)
  coords.forEach((pt,i) => assert(Math.abs(pt*25.4/72-expected[i]) < 0.01, file+' '+name))
}

for (const file of ['print.pdf','cut.pdf']) {
  box(file,'BleedBox',[0,0,paperW,paperH])
  box(file,'TrimBox',[bleed,bleed,bleed+width,bleed+height])
  assert(!/\bimage\b/.test(run('pdfimages','-list',file).toString()))
}

box('a4.pdf','MediaBox',[0,0,210,297])
const text = run('pdftotext','a4.pdf','-').toString()
assert(!/[·•�]/.test(text))
assert(text.includes('smooth feel'))
assert(text.includes('100%'))

// Sample the actual PDF at 20 pixels per mm. Coordinates refer to the trim origin.
const rgb = run('pdftoppm','-r','508','-singlefile','print.pdf')
const header = rgb.toString('ascii',0,64).match(/^P6\s+(\d+)\s+(\d+)\s+255\s/)
const pixel = (x,y) => {
  const i = header[0].length + 3*(Math.floor((y+bleed)*20)*Number(header[1])+Math.floor((x+bleed)*20))
  return rgb.subarray(i,i+3).toString('hex')
}
const same = (x,y,c) => assert.equal(pixel(x,y),c,'Ink at '+x+', '+y+' mm')
for (const [x,y] of [[9.799,5.705],[66.8,15.7],[37.8,1],[1,27],[38,40]]) {
  same(x,y,'000000')
}
// Compare the outer edge with ink just inside the cut, through the full bleed.
for (const [y,c] of [[21,'38e584'],[23.1,'0ab6ff'],[25.3,'aa119f'],[27.5,'ff6633'],[33,'181a1d']]) {
  for (let x=width-0.15; x<width+bleed-0.01; x+=0.05) same(x,y,c)
}
for (const [x,c] of [[2,'181a1d'],[17,'b62539'],[20,'45494f'],[24,'b53a17'],
  [62,'181a1d'],[66,'181a1d'],[72,'181a1d']]) {
  for (let y=-bleed+0.05; y<=0.15; y+=0.05) same(x,y,c)
}
console.log('PDF dimensions, text, vector output, cut paths and edge colors passed.')
