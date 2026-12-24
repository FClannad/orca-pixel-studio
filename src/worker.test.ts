import { assert, mockHost, mountWorker, test } from 'orca/testing'
import * as worker from './worker'

const ws = { id:'room', kind:'worktree', name:'Studio', path:'/studio', branch:'main', hostId:'local' }
const agent = { terminalId:'terminal', sessionId:'s', title:'Coding', agent:'Codex', state:'working', stateStartedAt:1 }
const results = {
  'workspace.list': { workspaces:[ws], truncated:false }, 'agents.list': {agents:[agent]},
  'terminal.focus': { focused:true }, 'workspace.open': { opened:true }
}
test('maps agent states, prioritizing explicit outcomes over hints', () => {
  assert.deepEqual([
    worker.classify('working','Editing'),worker.classify('working','Review PR'),worker.classify('working','Build'),
    worker.classify('blocked','Build'),worker.classify('waiting',''),worker.classify('done','Tests','failure'),
    worker.classify('done','','cancellation'),worker.classify('done','')
  ],['coding','thinking','testing','needs_you','needs_you','error','idle','done'])
})
test('tracks events and focuses only known live targets', async () => {
  const host = mockHost({results})
  const w = await mountWorker(worker,{host})
  const {actors} = await w.request('studio.get')
  assert.equal(actors[0].workspace,'Studio')
  assert.deepEqual(host.callsOf('agents.list'),[{workspaceId:'room'}])
  const before = w.posts.length // Orca replays workspace.changed on subscription.
  await w.emit('agent.status.changed',{workspaceId:'room',paneKey:'pane',sessionId:'s',state:'done',receivedAt:5,mainAgent:{state:'done',outcome:'failure',stateStartedAt:4}})
  await w.emit('workspace.changed',{context:null})
  assert.deepEqual(w.posts.slice(before), [{event:'studio.changed',payload:{refresh:true}}])
  assert.equal((await w.request('studio.get')).actors[0].state,'error')
  assert.deepEqual(await w.request('studio.focus',{id:actors[1].id}),{focused:false})
  assert.deepEqual(await w.request('studio.focus',{id:actors[0].id}),{focused:true})
  assert.deepEqual(host.callsOf('terminal.focus'),[{terminalId:'terminal'}])
  assert.deepEqual(w.refusals,[])
  await w.deactivate()
})
test('focuses a workspace without a terminal and restores preferences after restart',async () => {
  const host = mockHost({results:{...results,'agents.list':{agents:[{...agent,terminalId:null}]}}})
  const w = await mountWorker(worker,{host})
  const {id} = (await w.request('studio.get')).actors[0]
  await w.request('studio.focus',{id})
  assert.deepEqual(host.callsOf('workspace.open'),[{workspaceId:'room'}])
  await w.request('studio.change',{id,preset:'Rin'})
  await w.request('studio.change',{light:'dusk'})
  await w.request('studio.change',{mode:'preview'})
  await w.deactivate()
  const again = await mountWorker(worker,{host})
  const snap = await again.request('studio.get')
  assert.deepEqual([snap.actors[0].preset,snap.light,snap.mode],['Rin','dusk','preview'])
  assert.deepEqual(again.refusals,[])
  await again.deactivate()
})
test('a disappearing workspace does not hide other agents', async () => {
  const host = mockHost({results:{
    'workspace.list':{workspaces:[ws,{...ws,id:'gone'}],truncated:false},
    'agents.list':({workspaceId}:{workspaceId:string}) => {
      if(workspaceId==='gone') throw new Error('Unavailable')
      return {agents:[agent]}
    }
  }})
  const w = await mountWorker(worker,{host})
  const snapshot = await w.request('studio.get')
  assert.equal(snapshot.incomplete,true)
  assert.equal(snapshot.actors.filter(a => !a.preview).length,1)
  assert.deepEqual(w.refusals,[])
  await w.deactivate()
})
