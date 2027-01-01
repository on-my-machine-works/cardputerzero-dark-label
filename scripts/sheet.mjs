import { svg, width, height, bleed, scale, ink, cutLine, n } from './artwork.mjs'

// Coordinates are in millimeters. These are trim origins, not paper corners.
const copies = [[18.5, 50], [115.9, 50]]
const place = (x, y, body) => `<g transform="translate(${x} ${y}) ${scale}">${body}</g>`
const cut = cutLine('#ff00a0', 0.03)
export const a4Cut = svg('CardputerZero A4 cut paths only',
  copies.map(([x,y],i) => place(x,y,cut.replace('CutContour', 'CutContour-' + (i+1)))).join('\n'),
  210, 297, '0 0 210 297')

const copy = {
  title: 'CardputerZero rear label',
  size: 'Finished size  75.6 × 41.5 mm',
  holes: 'Two screw holes, each 7 mm across',
  art: 'Print at 100%',
  extra: 'The colors extend 2 mm past the cut line.',
  template: 'Cut template',
  ruler: 'Print scale',
  measure: ['Measure the line from 0 to 50.', 'It must be 50 mm long.'],
  note: 'Use the template to cut the holes and notches. Do not cut along the black rectangle.',
  steps: [
    ['Test the fit', 'Turn off page scaling. Print this page on plain paper.',
      'Cut out the template. Place it on the back of the device.',
      'Make sure that the holes and notches line up.'],
    ['Print the label', 'Use opaque white sticker paper. Leave the white letters unprinted.',
      'Add a matte film for a smooth feel and less glare.'],
    ['Cut the label', 'Align the template with the corner marks. Cut both holes first.',
      'Cut along the outline. Follow each notch.',
      'Some letters sit less than 0.3 mm from the edge.']
  ]
}

const line = (x,y,u,v,color='#17212a',sw=0.18) =>
  `<path d="M${n(x)} ${n(y)}L${n(u)} ${n(v)}" stroke="${color}" stroke-width="${sw}"/>`
const text = (x,y,size,str,weight=400,color='#15212d',anchor='start') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${str}</text>`

function marks(x,y) {
  const lines = []
  for (const i of [-1, 1]) for (const j of [-1, 1]) {
    const a = x + (i > 0 ? width : 0)
    const b = y + (j > 0 ? height : 0)
    const gap = bleed + 0.65
    lines.push(line(a+i*gap,b,a+i*(gap+2.9),b), line(a,b+j*gap,a,b+j*(gap+2.9)))
  }
  return lines.join('\n')
}

export function sheet() {
  const art = ink.replace(/ id="[^"]+"/g, '')
  const left = 18.5, right = 191.5, second = 115.9
  const blue = '#006b98', soft = '#435464'
  const parts = [
    '<g font-family="Arial, Liberation Sans, sans-serif">',
    text(left,21,8.2,copy.title,700),
    text(left,30,3.8,copy.size,500,soft),
    text(right,30,3.8,copy.holes,500,soft,'end'),
    text(left,41.5,4.15,copy.art,700,blue),
    text(right,41.5,3.55,copy.extra,400,soft,'end'),
    ...copies.map(([x,y]) => place(x,y,art)+marks(x,y)),
    text(left,105,3.55,copy.note,400,soft),
    line(left,112,right,112,'#adb9c0'),
    text(left,123,4.55,copy.template,700),
    place(left,129,cutLine('#17212a',0.13)),
    text(second,123,4.55,copy.ruler,700),
    line(second,141,second+50,141,'#17212a',0.25)
  ]
  for (let i=0; i<=50; i++) {
    const x = second+i
    const major = i%10===0
    parts.push(line(x,141,x,141-(major?6:i%5===0?4:2),'#17212a',major?0.25:0.14))
    if (major) parts.push(text(x,147,3.2,String(i),400,soft,'middle'))
  }
  copy.measure.forEach((str,i) => parts.push(text(second,159+i*6.5,3.55,str)))
  parts.push(line(left,182,right,182,'#adb9c0'))
  copy.steps.forEach(([title,...lines],i) => {
    const y = [196,228,254][i]
    parts.push(text(left,y,4.2,String(i+1),700,blue),text(left+7,y,4.1,title,700))
    lines.forEach((str,j) => parts.push(text(65,y+7*j,3.7,str)))
  })
  parts.push('</g>')
  return svg(copy.title, parts.join('\n'),210,297,'0 0 210 297')
}
