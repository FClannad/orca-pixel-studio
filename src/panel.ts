import { background, bubble, colors, equipment, sprite } from './art.ts'
import { crew, lighting, place, zone } from './model.ts'
import { demo, labels, lights, modes, presets, type Actor, type Change, type Snapshot } from './protocol.ts'

document.body.innerHTML = `
<style>
  * { box-sizing:border-box; letter-spacing:0 }
  :root { color-scheme:dark; --paper:#201e2a; --line:#423f50; --muted:#b4afc5; --ink:#faf7ff; --accent:#92e3cc; --hover:#332e42 }
  :root.light { color-scheme:light; --paper:#fffcfa; --line:#ddd6df; --muted:#685f74; --ink:#2c2637; --accent:#13665b; --hover:#f3eaf0 }
  body { margin:0 auto; max-width:768px; color:var(--ink); background:var(--paper); font:13px/1.4 system-ui,sans-serif; overflow-wrap:anywhere }
  header, footer, .line, .row, .toolbar { display:flex; gap:9px; align-items:center }
  header,footer,.toolbar { justify-content:space-between; flex-wrap:wrap; padding:11px 12px }
  header { padding-bottom:8px }
  h1,h2,p { margin:0 }
  h1 { font: bold 16px monospace }
  h2 { font-size:16px }
  .logo { display:grid; grid-template-columns:repeat(3,5px); grid-auto-rows:5px; gap:2px }
  .logo i { background:#f7828c } .logo i:nth-child(3n) { background:#ffd080 } .logo i:nth-child(4n) { background:#64d5bb }
  .logo i:nth-child(5) { visibility:hidden }
  button, select { cursor:pointer; color:inherit; font:inherit; border:0; background:none; padding:6px 8px; border-radius:4px; max-width:100% }
  button:hover, select:hover { background:var(--hover) }
  select, .modes { border:1px solid var(--line); font-size:12px }
  option { background:var(--paper) }
  .modes { border-radius:5px; padding:2px; display:flex; flex-wrap:wrap }
  .modes button { padding:4px 8px; color:var(--muted) }
  button[aria-pressed=true] { color:#292235; background:#8fe1c6; font-weight:600 }
  .icon { display:grid; place-items:center; width:28px; height:28px; padding:4px }
  .icon img { width:16px; height:16px; filter:invert(1) }
  .light .icon img { filter:none }
  small,time,.caption,footer,.muted { font:12px/1.5 system-ui,sans-serif; color:var(--muted) }
  .toolbar { padding-top:0 }
  #room { position:relative; width:100%; aspect-ratio:192/184 }
  canvas { display:block; image-rendering:pixelated; width:100%; height:auto }
  .hit { position:absolute; transform:translate(-50%,-100%); width:14%; height:24%; border-radius:8px }
  .hit:hover, .hit:focus-visible { background:#fff1; outline:2px dashed #fff7d2 }
  .caption { display:flex; align-items:center; justify-content:space-between; gap:6px; padding:10px 12px; border-bottom:1px solid var(--line) }
  #mode { font-weight:700; color:var(--accent) }
  #mode.preview { color:#ffaf82 } .light #mode.preview { color:#a43753 }
  .row { width:100%; text-align:left; border-bottom:1px solid var(--line); padding:7px 12px; border-radius:0 }
  .avatar { width:36px; flex:none; background:#f2ad97; border-radius:5px }
  .info { min-width:0; flex:1 } .info>* { display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
  .state { font-size:12px; font-weight:500; display:flex; align-items:center; gap:6px; flex:none }
  .state::before { content:''; width:7px; height:7px; background:var(--status); box-shadow:0 0 0 1px #35243755; border-radius:50% }
  dialog { background:var(--paper); color:var(--ink); padding:16px; border:2px solid #f58197; width:min(320px,94%); border-radius:6px; box-shadow:4px 4px #503456; max-height:94vh }
  dialog::backdrop { background:#17122f80 }
  dialog .avatar { width:58px } dialog p { padding:12px; background:var(--hover); margin:12px 0; border-left:3px solid #f58197 }
  dialog .line { justify-content:space-between; flex-wrap:wrap }
  dialog #name { white-space:normal; overflow-wrap:anywhere }
  #jump { background:#8fe1c6; color:#242134; width:100%; margin-top:12px; font-weight:600; padding:9px }
  #jump:disabled { opacity:.55 }
  #problem:not(:empty), #feedback:not(:empty), .empty { display:block; padding:10px 12px; color:var(--muted) }
  @media(max-width:285px) { .toolbar { gap:5px } .row { padding:6px; gap:6px } .avatar { width:30px } }
</style>
<header><div class="line"><span class="logo" aria-hidden="true">${'<i></i>'.repeat(9)}</span><h1>Pixel Studio</h1></div>
<div class="line"><time></time><button class="icon" id="refresh" title="Refresh crew" aria-label="Refresh crew"><img alt="" src="icons/refresh-cw.svg"></button></div></header>
<div class="toolbar"><div class="modes" role="group" aria-label="Crew source"></div><select id="light" aria-label="Lighting" title="Room lighting"></select></div>
<div id="room"><canvas width="192" height="184" aria-label="Studio desk, build rack, cafe and service bell"></canvas></div>
<div class="caption"><span id="mode"></span><span id="counts"></span></div>
<div role="status" id="problem"></div><div id="roster"></div>
<footer><span id="attention"></span><span id="period"></span></footer>
<dialog aria-labelledby="name"><div class="line"><small id="kind"></small><button class="icon" id="close" aria-label="Close" title="Close"><img alt="" src="icons/x.svg"></button></div>
<div class="line"><canvas class="avatar" width="36" height="36"></canvas><div class="info"><h2 id="name"></h2><span class="state"></span></div></div>
<div id="location"></div><p id="activity"></p><label class="line">Character<select id="costume"></select></label>
<button id="jump">Focus workspace</button><div id="feedback" role="status"></div></dialog>`

const el = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!
const ctx = el<HTMLCanvasElement>('#room canvas').getContext('2d')!
const layer = document.createElement('canvas')
layer.width = 192; layer.height = 184
const dialog = el<HTMLDialogElement>('dialog')
const costume = el<HTMLSelectElement>('#costume'), light = el<HTMLSelectElement>('#light')
const jump = el<HTMLButtonElement>('#jump')
const names = ['Hoodie','Cat ears','Glasses','Mage','Barista','Eyepatch']
presets.forEach((preset, i) => costume.add(new Option(`${preset} · ${names[i]}`, preset)))
lights.forEach(l => light.add(new Option(l === 'auto' ? 'Auto light' : l[0].toUpperCase()+l.slice(1), l)))
let snapshot: Snapshot = { actors: demo, light:'auto', mode:'auto', incomplete:false }
let selected = ''
let cast: ReturnType<typeof place> = []
const positions = new Map<string, { x:number; y:number; hit:HTMLButtonElement }>()
let tick = 0, palette = ''
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function clock() {
  const now = new Date(), period = lighting(snapshot.light, now.getHours())
  el('time').textContent = now.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })
  el('#period').textContent = period[0].toUpperCase()+period.slice(1)
  const dark = !document.documentElement.classList.contains('light')
  if (palette !== period+dark) {
    background(layer.getContext('2d')!, period, dark)
    palette = period+dark
  }
}

function paint() {
  ctx.drawImage(layer,0,0)
  equipment(ctx,tick,cast.some(({actor}) => zone(actor.state) === 'bell'))
  cast.forEach(({actor,x,y},i) => {
    const pos = positions.get(actor.id)!
    const distance = Math.hypot(x-pos.x,y-pos.y)
    const step = zone(actor.state) === 'bell' ? 13 : 8
    const moving = distance > step && !reduced.matches
    if(distance) {
      pos.x = moving ? Math.round(pos.x+(x-pos.x)*step/distance) : x
      pos.y = moving ? Math.round(pos.y+(y-pos.y)*step/distance) : y
      pos.hit.style.left = `${pos.x/192*100}%`; pos.hit.style.top = `${pos.y/184*100}%`
    }
    ctx.save(); ctx.translate(pos.x,pos.y)
    sprite(ctx,actor,tick+i*3,moving); bubble(ctx,actor.state,tick+i); ctx.restore()
  })
}

function portrait(canvas: HTMLCanvasElement, a: Actor) {
  const c = canvas.getContext('2d')!
  c.clearRect(0,0,36,36);c.save();c.translate(18,35);sprite(c,a,0);c.restore()
}
function status(node: HTMLElement,a:Actor) {
  node.style.setProperty('--status',colors[a.state]); node.textContent = labels[a.state]
}
function show(actor:Actor) {
  selected = actor.id
  el('#feedback').textContent = ''
  render()
  dialog.showModal()
}

function render() {
  const {actors,preview,count} = crew(snapshot)
  el('#mode').textContent = preview ? 'Preview crew' : 'Live crew'
  el('#mode').classList.toggle('preview',preview)
  el('#counts').textContent = preview ? `${actors.length} samples · ${count} live` : `${count} agents`
  const alerts = actors.filter(a => zone(a.state) === 'bell').length
  el('#attention').textContent = alerts ? `${alerts} at the bell` : snapshot.incomplete ? 'Partial roster' : 'All clear'
  el('#problem').textContent = snapshot.incomplete ? 'Some workspaces are unavailable. Refresh to retry.' : ''
  light.value = snapshot.light
  for(const mode of modes) el(`#${mode}`).setAttribute('aria-pressed', String(mode === snapshot.mode))
  const active = actors.find(a => a.id === selected)
  if (!active) {selected = '';dialog.close()}
  else {
    portrait(el<HTMLCanvasElement>('dialog canvas'),active)
    el('#kind').textContent = `${active.preview ? 'Preview' : 'Live'} · ${active.preset}`
    el('#name').textContent = active.name; el('#name').title = active.name
    status(el('dialog .state'),active)
    el('#location').textContent = `${active.workspace} / ${active.branch}`
    el('#activity').textContent = active.activity
    costume.value = active.preset; jump.hidden = active.preview
  }
  cast = place(actors,selected)
  for(const [id,pos] of positions) if (!cast.some(a => a.actor.id === id)) { pos.hit.remove(); positions.delete(id) }
  for(const {actor,x,y} of cast) {
    if(!positions.has(actor.id)) {
      const hit = document.createElement('button')
      hit.className='hit'; hit.onclick=() => show(actor); el('#room').append(hit)
      hit.style.left = `${x/192*100}%`; hit.style.top = `${y/184*100}%`
      positions.set(actor.id, {x,y,hit})
    }
    const {hit} = positions.get(actor.id)!
    hit.title = `${actor.name} · ${labels[actor.state]}`; hit.setAttribute('aria-label',hit.title)
  }
  const roster = el('#roster')
  roster.replaceChildren()
  if(!actors.length) {roster.innerHTML = '<span class="empty">No live agents</span>'}
  for(const a of actors) {
    const row = document.createElement('button')
    row.className='row'; row.onclick=() => show(a)
    row.innerHTML='<canvas class="avatar" width="36" height="36"></canvas><span class="info"><strong></strong><small></small></span><span class="state"></span>'
    portrait(row.querySelector('canvas')!,a);status(row.querySelector<HTMLElement>('.state')!,a)
    row.querySelector('strong')!.textContent = a.name; row.querySelector('small')!.textContent = a.workspace
    row.title = `${a.name} · ${a.workspace} / ${a.branch}`
    roster.append(row)
  }
  clock();paint()
}

let queue = Promise.resolve(), retry = 0, stale = false
function update(change?: Change) {
  queue = queue.then(async () => {
    try {
      snapshot = change ? await orca.plugin.request('studio.change',change) : await orca.plugin.request('studio.get')
      render()
    } catch {
      render()
      el(dialog.open ? '#feedback' : '#problem').textContent = change ? 'Preference not saved.' : 'Orca unavailable. Showing the last crew.'
    }
  })
}
function schedule() {
  stale = true
  if (document.hidden || retry) return
  retry = window.setTimeout(() => {retry = 0; if(!document.hidden) { stale = false; update() }},350)
}
for (const mode of modes) {
  const button = document.createElement('button')
  button.id=mode; button.textContent=mode[0].toUpperCase()+mode.slice(1)
  button.onclick=() => update({mode}); el('.modes').append(button)
}
light.onchange=() => update({light:lights[light.selectedIndex]})
costume.onchange=() => update({id:selected,preset:presets[costume.selectedIndex]})
el('#close').onclick=() => dialog.close()
el('#refresh').onclick=() => update()
jump.onclick=async () => {
  jump.disabled=true
  try {
    const {focused} = await orca.plugin.request('studio.focus',{id:selected})
    if(focused) dialog.close()
    else el('#feedback').textContent='Could not focus this agent.'
  } catch { el('#feedback').textContent='Workspace unavailable.' }
  finally { jump.disabled=false }
}
let timer = 0
function animate() {
  window.clearInterval(timer)
  if(document.hidden) return
  if(stale) schedule()
  clock();paint()
  timer = window.setInterval(() => {
    if(!reduced.matches) tick++
    if(reduced.matches || tick%8===0 || !document.hasFocus()) clock()
    paint()
  }, reduced.matches ? 15000 : document.hasFocus() ? 125 : 1250)
}
document.addEventListener('visibilitychange',animate)
window.addEventListener('focus',animate); window.addEventListener('blur',animate)
reduced.addEventListener('change',animate)
orca.on('theme', () => {clock();paint()})
orca.plugin.on('studio.changed',({refresh}) => {
  if(refresh || document.hidden) schedule()
  else if(!dialog.open) schedule()
})
render(); animate(); update()
