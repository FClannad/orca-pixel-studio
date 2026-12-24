import type { Actor, Light, State } from './protocol.ts'

type Pen = CanvasRenderingContext2D
type Palette = [string, string, string, string]
const ink = '#302943', cream = '#fff4d5', jade = '#69e6be', gold = '#ffcb67'
export const colors: Record<State, string> = {
  coding: jade, thinking: '#c5acff', testing: gold, needs_you: '#ff966c',
  error: '#ff6184', idle: '#9ab5cf', done: '#85dfff'
}
const looks: Record<Actor['preset'], Palette> = {
  Sora: ['#30557b','#568fba','#35bcae','#27778b'], Mochi: ['#c35474','#ff90a1','#ffe3bd','#e5737f'],
  Ren: ['#534462','#897190','#6c89dd','#384682'], Yume: ['#8f77bf','#d0acf8','#8560bc','#523986'],
  Hana: ['#893f46','#db7657','#ef535e','#962f52'], Rin: ['#393262','#7168b3','#596195','#373356']
}

function brush(c: Pen) {
  return (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
}

/** Origin at foot level. All details use the same one-pixel grid as the furniture. */
export function sprite(c: Pen, a: Actor, tick: number, walking = false) {
  const r = brush(c), p = a.preset, s = a.state
  const [hair, shine, shirt, shade] = looks[p]
  const beat = (tick >> 1) % 2
  const bob = walking ? beat * 2 : s === 'idle' ? 1 : (tick >> 2) % 2
  const skin = '#ffd4ae'
  r(-9,-1,18,2,'#41274655')
  for (const x of [-6,2]) {
    const lift = walking && (x < 0) === Boolean(beat) ? 2 : 0
    r(x,-6,4,6-lift,ink); r(x+1,-5,2,2,cream)
  }
  c.save(); c.translate(0,-bob)
  r(-6,-13,12,10,ink); r(-8,-11,16,6,ink)
  r(-5,-12,10,8,shade); r(-5,-11,9,6,shirt); r(-1,-10,2,5,cream)
  if (p === 'Hana') {r(-4,-8,8,4,cream); r(-3,-11,6,2,'#e44959')}
  if (p === 'Sora') {r(-8,-14,16,5,shade); r(-7,-13,14,3,shirt)}
  for (const x of [-8,5]) {
    const lift = s === 'coding' || walking ? (x < 0 ? beat : 1-beat)*2 : s === 'done' ? 4 : 0
    r(x,-9-lift,3,4,shade); r(x,-8-lift,3,2,skin)
  }
  if (p === 'Rin' || p === 'Yume') {
    r(-10,-21,20,13,ink); r(-9,-20,18,11,hair)
  }
  if (p === 'Hana') for (const x of [-12,6]) {
    r(x,-25,6,8,ink); r(x+1,-24,4,6,hair); r(x,-22,6,2,'#ff556f')
  }
  r(-7,-27,14,16,ink); r(-9,-25,18,12,ink); r(-10,-23,20,8,ink)
  r(-6,-26,12,14,hair); r(-8,-24,16,10,hair); r(-9,-22,18,6,hair)
  r(-6,-20,12,7,skin); r(-4,-13,8,2,skin); r(-6,-20,12,2,'#eb957c')
  r(-7,-23,14,4,hair); r(-6,-20,2,3,hair); r(2,-20,2,2,hair); r(-2,-20,2,1,hair)
  r(-6,-24,7,2,shine); r(3,-23,3,1,shine); r(-8,-21,2,3,shine)
  for (const x of [-4,2]) {
    if (tick%31 === 7 || s === 'idle' || s === 'done') {
      r(x,-16,3,1,ink); if (s === 'done') r(x+1,-17,1,1,ink)
    } else {r(x,-17,2,3,ink); r(x,-17,1,1,cream)}
    r(x-1,-14,3,1,'#fa8e84')
    if (p === 'Ren') {
      r(x-2,-18,5,1,ink); r(x-2,-14,5,1,ink); r(x-2,-17,1,3,ink); r(x+2,-17,1,3,ink)
    }
  }
  if (p === 'Ren') { r(-1,-17,2,1,ink); r(-3,-29,3,3,hair); r(-1,-30,3,1,hair) }
  if (p === 'Mochi') for (const sign of [-1,1]) {
    for(let i=0;i<6;i++) {
      const x = sign < 0 ? -9 : 8-i
      r(x,-30+i,1+i,1,ink); if(i>1) r(x+1,-30+i,i-1,1,i>3?'#ffb49e':hair)
    }
  }
  if (p === 'Sora') {
    r(-7,-28,14,2,ink); r(-6,-27,12,2,shirt)
    for(const x of [-11,7]) {r(x,-21,4,7,ink); r(x+1,-20,2,5,shirt)}
  }
  if (p === 'Rin') {
    r(-6,-18,6,5,ink); r(-5,-17,4,3,cream); r(-4,-18,2,5,cream)
    for(let i=0;i<6;i++) r(i-1,-18-i,2,1,cream)
    r(5,-23,4,2,gold); r(6,-24,2,4,gold); r(-1,-30,2,4,hair); r(1,-31,3,2,hair)
  }
  if (p === 'Yume') {
    for(let i=0;i<10;i++) { r(-i,-33+i,2*i+4,1,ink); r(1-i,-33+i,2*i+2,1,shade) }
    r(-8,-25,17,2,gold); r(-12,-23,24,3,ink); r(-11,-23,22,2,shirt); r(3,-34,4,3,gold)
  }
  if (p === 'Hana') { r(-6,-27,12,2,cream); for (let i=-6;i<7;i+=4) r(i,-28,3,2,cream) }
  if (s === 'idle') { r(-3,-8,6,4,cream); r(-2,-8,4,1,hair); r(3,-7,2,2,cream) }
  if (s === 'error' || s === 'needs_you') {r(7,-18+beat,2,4,'#81ecff'); r(8,-19+beat,1,1,cream)}
  c.restore()
}

export function bubble(c: Pen, state: State, tick: number) {
  const r = brush(c), alert = state === 'error' || state === 'needs_you'
  c.save(); c.translate(0,-39 - (alert ? tick%3 : (tick>>2)%2))
  r(-7,-5,14,11,ink); r(-8,-4,16,9,ink); r(-2,6,3,2,ink)
  r(-6,-4,12,9,colors[state]); r(-7,-3,14,7,colors[state]); r(-1,4,2,2,colors[state])
  if(alert) { r(-1,-3,2,4,ink); r(-1,2,2,2,ink) }
  if(state === 'thinking') for(let i=-1;i<2;i++) r(i*4-1,tick%3 === i+1 ? -2 : 0,2,2,ink)
  if(state === 'coding') for(let i=0;i<5;i++) {
    const x = Math.abs(2-i); r(-5+x,i-2,2,1,ink); r(4-x,i-2,2,1,ink)
  }
  if(state === 'testing') {r(-5,-1,10,3,ink); r(-4,0,1+tick%8,1,cream)}
  if(state === 'done') for(let i=0;i<7;i++) r(i-4,1-Math.abs(i-2),2,2,ink)
  if(state === 'idle') { r(-3,-2,6,1,ink); r(-3,2,6,1,ink); for(let i=0;i<4;i++) r(1-i,i-1,2,1,ink) }
  c.restore()
}

const skies = {
  morning: ['#88dafa','#ffe4af','#fffabf','#77a8d1','#a8c2ce'],
  afternoon: ['#59b8ea','#c3f3ff','#ffffda','#5c83bf','#8bbada'],
  dusk: ['#916bc2','#ffb28c','#ffdf83','#645387','#9b6995'],
  night: ['#1b214e','#5357a8','#fffbc4','#272953','#41437b']
}
export function background(c: Pen, light: Exclude<Light,'auto'>, dark: boolean) {
  const r = brush(c), night = light === 'night', dusk = light === 'dusk'
  const [top, bottom, sun, near, far] = skies[light]
  const wall = night ? '#63527b' : dusk ? '#bf7392' : '#f6bf9d'
  const wood = night ? '#965d67' : '#cc775e', floor = night ? '#795575' : dusk ? '#c87973' : '#e09870'
  r(0,0,192,184,ink); r(3,3,186,64,wall)
  for(let y=6;y<65;y+=7) r(4,y,184,1,'#8a405533')
  r(6,4,125,56,ink)
  const sky = c.createLinearGradient(0,6,0,49)
  sky.addColorStop(0,top); sky.addColorStop(1,bottom)
  c.fillStyle = sky; c.fillRect(8,6,121,51)
  for (let i=0;i<20;i++) {
    const x=11+(i*43)%105, y=9+(i*19)%23
    if(night) { r(x,y,1,1,cream); if (i%4===0) {r(x-1,y,3,1,cream); r(x,y-1,1,3,cream)} }
    else if(i%5===0) { r(x-3,y,15,2,'#fff6e9aa'); r(x,y-2,8,2,'#fff6e9aa') }
  }
  const sy = dusk ? 28 : 17
  for(let i=-7;i<=7;i++) {
    const w = Math.round(Math.sqrt(50-i*i))
    r(87-w,sy+i,2*w,1,sun)
  }
  for(let i=0;i<17;i++) {
    const x=8+i*7, h=13+(i*17)%14
    r(x,56-h,8,h,far); r(x+2,54-h,3,2,far)
    if(i%4===0) r(x+3,49-h,1,6,far)
  }
  for(let i=0;i<11;i++) {
    const x=8+i*11, h=7+(i*11)%16
    r(x,57-h,10,h,near); r(x,57-h,2,h,ink+'42')
    for(let j=3;j<h;j+=4) for(const k of [3,7]) r(x+k,57-h+j,2,2,(i+j+k)%3 ? bottom+'77' : gold)
  }
  for(const x of [8,54,108,126]) { r(x,6,3,51,'#513950'); r(x,6,1,51,'#bb8178') }
  r(8,11,121,2,'#513950'); r(6,56,125,5,'#724454'); r(6,56,125,2,'#ffd88d')
  for (let i=0;i<5;i++) {r(4+i*2,4,2,39-i*6,i%2?'#ae4c69':'#e77481');r(127-i*2,4,2,37-i*6,i%2?'#ae4c69':'#e77481')}
  // Staggered parquet and the raised platform lip give each floor depth.
  r(3,65,186,112,floor)
  for(let y=65;y<177;y+=8) {
    r(3,y,186,1,'#562b5255'); r(3,y+1,186,1,'#ffe69e44')
    for(let x=6+y%3*11;x<188;x+=36) {
      r(x,y,1,8,'#562b5255'); r(x-3,y+4,Math.min(189-x,8),1,'#ffc18944')
    }
  }
  r(3,103,186,6,'#793e51'); r(3,103,186,2,'#ffc58d'); r(3,108,186,2,ink)
  for(let i=0;i<3;i++) {r(96-i*3,104+i*4,22+i*6,4,'#975160'); r(96-i*3,104+i*4,22+i*6,2,'#ffbb83')}
  r(3,177,186,4,wood);r(3,177,186,1,cream)
  function plant(x:number,y:number) {
    r(x-5,y-7,10,8,ink); r(x-4,y-6,8,6,'#bd5864'); r(x-6,y-8,12,3,cream)
    for(const [dx,dy] of [[-7,-14],[3,-16],[-3,-21],[-5,-12],[0,-13]]) {
      r(x+dx,y+dy,6,6,'#27606a'); r(x+dx+1,y+dy-2,4,6,'#43ae86'); r(x+dx+1,y+dy,2,3,'#b3ea89')
    }
  }
  function desk(x:number) {
    r(x,77,45,8,'#62384b');r(x+2,83,4,9,ink);r(x+39,83,4,9,ink)
    r(x-1,74,47,6,ink);r(x,75,45,3,'#ffcc8b');r(x,78,45,2,wood)
    r(x+9,69,4,6,ink);r(x+5,73,13,2,ink);r(x,54,25,17,ink);r(x+2,56,21,12,'#246078')
    for(let i=0;i<4;i++) {r(x+4,58+i*2,1,1,cream);r(x+7+i%2*2,58+i*2,6+i,1,i%2?jade:gold)}
    r(x+5,76,14,2,'#80677a');r(x+32,71,5,5,cream);r(x+33,71,3,1,ink)
  }
  desk(12); desk(65)
  // Equipment cupboard, status display and three rack shelves.
  r(135,9,50,26,ink);r(137,11,46,22,'#595572');r(139,13,42,18,'#26384d')
  for(let i=0;i<12;i++) r(142+i*3,27-(i*7)%11,2,2+(i*7)%11,i%4?jade:gold)
  r(139,37,45,54,ink);r(141,39,41,48,'#777892')
  for(let y=41;y<85;y+=11) {
    r(143,y,37,10,ink);r(145,y+1,33,7,'#3e4862')
    for(let j=0;j<8;j++)r(146+j*2,y+2,1,5,'#1c253e')
  }
  r(9,138,88,34,'#944657'); r(10,139,86,32,'#46a9a0');r(13,142,80,26,'#ffdc9b');r(15,144,76,22,'#30858a')
  for(let x=17;x<90;x+=5) {r(x,146,2,1,jade);r(x,163,2,1,jade)}
  r(16,123,71,33,ink);r(18,125,67,25,'#a54364')
  for(const x of [20,42,64]) {r(x,126,19,15,'#dd5875');r(x,126,19,2,'#ff9591');r(x,143,19,7,'#ff817e')}
  for(const x of [12,81]) {r(x,137,10,19,ink);r(x+1,138,8,14,'#dc5575');r(x+1,138,8,4,'#ffac90')}
  r(43,156,23,12,ink);r(44,157,21,7,'#ffc482');r(44,164,21,3,wood);r(48,153,5,6,cream);r(49,153,3,1,ink);r(53,155,2,2,cream)
  plant(14,134);plant(94,143);plant(121,89);plant(179,132)
  r(113,137,62,19,ink);r(115,140,58,14,'#a04450');r(116,141,56,8,wood)
  for(let x=118;x<171;x+=6) r(x,141,1,9,'#984956')
  r(111,133,66,7,ink);r(112,134,64,3,'#ffd798');r(112,137,64,2,wood)
  r(117,120,12,14,ink); r(118,121,10,11,'#fff1cc'); r(120,124,6,1,wood); r(120,127,4,1,wood)
  for(const [x,y] of [[20,25],[117,25],[103,134]]) {
    const standing = y>100
    r(x,y-(standing?11:21),1,22,ink)
    if(standing) r(x-4,y+10,9,2,ink)
    r(x-6,y-3,13,6,ink);r(x-4,y-6,9,4,ink);r(x-5,y-2,11,4,gold);r(x-3,y-5,7,4,gold);r(x-2,y+2,5,2,cream)
    if(night || dusk) {
      const glow = c.createRadialGradient(x,y,1,x,y,23)
      glow.addColorStop(0,'#fff8a5ae'); glow.addColorStop(1,'#ffb25600'); c.fillStyle=glow;c.fillRect(x-23,y-23,46,46)
    }
  }
  if(dark) r(3,3,186,178,'#29153b20')
}

export function equipment(c: Pen, tick: number, ringing: boolean) {
  const r=brush(c)
  for(let i=0;i<4;i++) for(let k=0;k<3;k++) {
    r(166+k*4,45+i*11,2,2,(tick+i+k)%4 ? [jade,gold,'#ff6784'][k] : ink)
  }
  for(const x of [12,65]) r(x+19,66,2,1,tick%4<2 ? cream : '#246078')
  r(152,134,14,2,ink);r(153,128,12,6,ink);r(155,126,8,3,ink);r(158,124,2,2,ink)
  r(154,129,10,4,gold);r(156,127,6,3,gold);r(156,129,2,2,cream)
  if(ringing && tick%4<2) for(const sign of [-1,1]) {
    r(158+sign*9,127,2,4,cream);r(158+sign*7,124,2,2,cream)
  }
  for(let i=0;i<3;i++)r(50+(i+tick)%2,151-i*3-tick%3,1,2,'#fff5e6bb')
}
