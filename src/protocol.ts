export const presets = ['Sora', 'Mochi', 'Ren', 'Yume', 'Hana', 'Rin'] as const
export const lights = ['auto', 'morning', 'afternoon', 'dusk', 'night'] as const
export const modes = ['auto', 'live', 'preview'] as const
export const labels = {
  coding: 'Coding', thinking: 'Thinking', testing: 'Testing', needs_you: 'Needs you',
  error: 'Error', idle: 'Idle', done: 'Done'
}
export type State = keyof typeof labels
export type Preset = typeof presets[number]
export type Light = typeof lights[number]
export type Mode = typeof modes[number]
export type Actor = {
  id: string; name: string; workspace: string; branch: string; state: State
  activity: string; preset: Preset; preview: boolean
}
export type Snapshot = { actors: Actor[]; incomplete: boolean; light: Light; mode: Mode }
export type Change = { light: Light } | { mode: Mode } | { id: string; preset: Preset }

export const demo: Actor[] = ([
  ['Sora', 'coding', 'Canvas', 'feat/tiles', 'Drawing the skyline'],
  ['Mochi', 'thinking', 'Design', 'main', 'Reviewing sprite poses'],
  ['Ren', 'testing', 'Engine', 'ci/smoke', 'Running smoke tests'],
  ['Hana', 'needs_you', 'Launch', 'release', 'Waiting for release approval'],
  ['Yume', 'idle', 'Audio', 'main', 'Coffee break'],
  ['Rin', 'done', 'Library', 'fix/icons', 'Finished the icon set']
] as const).map(([name, state, workspace, branch, activity]) => ({
  id: `demo:${name}`, name, preset: name, state, workspace, branch, activity, preview: true
}))

declare module 'orca' {
  interface PluginRequests {
    'studio.get': { output: Snapshot }
    'studio.focus': { input: { id: string }; output: { focused: boolean } }
    'studio.change': { input: Change; output: Snapshot }
  }
  interface PluginPanelEvents { 'studio.changed': { refresh: boolean } }
}
