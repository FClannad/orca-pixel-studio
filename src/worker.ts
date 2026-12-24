import type { OrcaWorkerApi, PluginEvents } from 'orca/worker'
import type { HostMethods } from 'orca/host'
import { demo, lights, modes, presets, labels, type Actor, type State, type Snapshot, type Preset } from './protocol.ts'

type Agent = HostMethods['agents.list']['result']['agents'][number]
type Status = PluginEvents['agent.status.changed']
type Target = { workspaceId: string; terminalId: string | null }
type Preferences = Pick<Snapshot, 'mode' | 'light'> & { costumes: Record<string, Preset> }

export function classify(state: Agent['state'], hint: string, outcome?: string): State {
  if (state === 'waiting' || state === 'blocked') return 'needs_you'
  if (state === 'done') {
    if (outcome === 'failure') return 'error'
    return outcome && outcome !== 'success' ? 'idle' : 'done'
  }
  if (/\b(test(s|ing)?|build(ing)?|lint(ing)?|ci|pytest|vitest|checking)\b|测试|构建/i.test(hint)) return 'testing'
  if (/\b(think(ing)?|plan(ning)?|research|design|review(ing)?|analy[sz]e)\b|思考|分析|审查/i.test(hint)) return 'thinking'
  return 'coding'
}

function preferences(value: unknown): Preferences {
  const raw = (value ?? {}) as Partial<Preferences>
  return {
    light: raw.light && lights.includes(raw.light) ? raw.light : 'auto',
    mode: raw.mode && modes.includes(raw.mode) ? raw.mode : 'auto',
    costumes: Object.fromEntries(Object.entries(raw.costumes ?? {}).filter(([,p]) => presets.includes(p)))
  }
}

export default function activate(orca: OrcaWorkerApi) {
  const events = new Map<string, Status>()
  let targets = new Map<string, Target>()
  let live: Actor[] = []
  let incomplete = false
  let prefs: Preferences | undefined
  let pending: Promise<void> | undefined
  let dirty = true
  const notify = (refresh: boolean) => orca.panels.post('studio.changed', { refresh })
  let notified = false
  const invalidate = () => {
    dirty = true
    if (!notified) notify(true)
    notified = true
  }
  orca.events.on('agent.status.changed', event => {
    for (const key of [event.sessionId, event.terminalId]) {
      if (!key || (events.get(key)?.receivedAt ?? 0) > event.receivedAt) continue
      events.set(key,event)
      if (events.size > 512) events.delete(events.keys().next().value!)
    }
    invalidate()
  })
  orca.events.on('workspace.changed', invalidate)
  orca.events.on('workspace.created', invalidate)
  orca.events.on('workspace.removed', invalidate)

  async function refresh() {
    const list = await orca.host.call('workspace.list')
    let partial = list.truncated
    const next = new Map<string, Target>()
    const rows: Actor[][] = []
    // Bound concurrent calls and retain host order regardless of response order.
    let cursor = 0
    async function readNext() {
      while (cursor < list.workspaces.length) {
        const n = cursor++
        const ws = list.workspaces[n]
        try {
          const { agents } = await orca.host.call('agents.list', { workspaceId: ws.id })
          rows[n] = agents.map((a, i) => {
            const key = a.sessionId || a.terminalId
            const event = (a.sessionId && events.get(a.sessionId)) || (a.terminalId && events.get(a.terminalId))
            const latest = event && event.receivedAt >= a.stateStartedAt &&
              (!event.sessionId || !a.sessionId || event.sessionId === a.sessionId) &&
              (!event.workspaceListId || event.workspaceListId === ws.id) ? event : undefined
            const state = latest?.state ?? a.state
            const outcome = latest?.mainAgent?.state === state ? latest.mainAgent.outcome : undefined
            const title = latest?.title || a.title || a.agent || 'Agent'
            const id = `live:${JSON.stringify([ws.id, key || i, a.terminalId])}`
            next.set(id, { workspaceId: ws.id, terminalId: a.terminalId })
            const status = classify(state, `${title} ${a.task?.title ?? ''}`, outcome)
            return {
              id, name: title, workspace: ws.name, branch: ws.branch || 'No branch', state: status,
              activity: [a.task?.title || a.agent, outcome || labels[status]].filter(Boolean).join(' · '),
              preview: false, preset: presets[(n + i) % presets.length]
            }
          })
        } catch { partial = true }
      }
    }
    await Promise.all(Array.from({length: 4}, readNext))
    live = rows.flat()
    targets = next
    incomplete = partial
  }

  async function get(): Promise<Snapshot> {
    prefs ??= preferences(await orca.storage.get('preferences'))
    if (!pending && dirty) {
      dirty = false
      pending = refresh().catch(() => {
        incomplete = true
        dirty = true
      }).finally(() => { pending = undefined })
    }
    await pending
    const { light, mode, costumes } = prefs
    const actors = [...live, ...demo].map(a => ({ ...a, preset: costumes[a.id] ?? a.preset }))
    return { actors, incomplete, light, mode }
  }
  orca.panels.handle('studio.get', async () => {
    notified = false
    if (pending) await pending
    dirty = true
    return get()
  })
  let writes = Promise.resolve()
  orca.panels.handle('studio.change', change => {
    const write = writes.then(async () => {
      await get()
      const next = preferences(prefs)
      if ('light' in change && lights.includes(change.light)) next.light = change.light
      else if ('mode' in change && modes.includes(change.mode)) next.mode = change.mode
      else if ('preset' in change && presets.includes(change.preset) &&
        (targets.has(change.id) || demo.some(a => a.id === change.id))) next.costumes[change.id] = change.preset
      else throw new Error('Invalid preference')
      await orca.storage.set('preferences', next)
      prefs = next
      notify(false)
    })
    writes = write.catch(() => {})
    return write.then(get)
  })
  orca.panels.handle('studio.focus', async ({ id }) => {
    await get()
    const target = targets.get(id)
    if (!target) return { focused: false }
    const { terminalId, workspaceId } = target
    if (terminalId && orca.host.has('terminal.focus')) {
      try { return await orca.host.call('terminal.focus', { terminalId }) }
      catch { /* A closed terminal can still have an open workspace. */ }
    }
    const { opened } = await orca.host.call('workspace.open', { workspaceId })
    return { focused: opened }
  })
}
