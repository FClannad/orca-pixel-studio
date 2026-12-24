import { assert, test } from 'orca/testing'
import { crew, lighting, place, zone } from './model'
import { demo, type Snapshot } from './protocol'

test('auto previews only with no active agents; explicit live and preview modes win', () => {
  const snap: Snapshot = { actors:demo, mode:'auto', light:'auto', incomplete:false }
  assert.equal(crew(snap).preview,true)
  assert.equal(crew({...snap,mode:'live'}).actors.length,0)
  const live = {...demo[0],preview:false}
  assert.equal(crew({...snap,actors:[...demo,live]}).preview,false)
  assert.equal(crew({...snap,actors:[...demo,live],mode:'preview'}).actors.length,6)
  assert.equal(crew({...snap,actors:[...demo,{...live,state:'done'}]}).preview,true)
})
test('routes all states, never overlaps seats and brings selected overflow into view', () => {
  assert.deepEqual(demo.map(a => zone(a.state)),['desk','desk','build','bell','lounge','lounge'])
  assert.equal(zone('error'),'bell')
  const seats = place([...demo,{...demo[0],id:'extra'}],'extra')
  assert.equal(new Set(seats.map(a => `${a.x}:${a.y}`)).size,6)
  assert.equal(seats.some(a => a.actor.id==='extra'),true)
})
test('local time periods and manual override', () => {
  assert.deepEqual([5,6,12,17,20].map(h=>lighting('auto',h)),['night','morning','afternoon','dusk','night'])
  assert.equal(lighting('morning',23),'morning')
})
