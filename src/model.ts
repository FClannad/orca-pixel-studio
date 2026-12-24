import type { Actor, Light, Snapshot, State } from './protocol.ts'

export function crew(snapshot: Snapshot) {
  const live = snapshot.actors.filter(a => !a.preview)
  const preview = snapshot.mode === 'preview' || (snapshot.mode === 'auto' &&
    !live.some(a => a.state !== 'idle' && a.state !== 'done'))
  return { preview, actors: preview ? snapshot.actors.filter(a => a.preview) : live, count: live.length }
}

export function lighting(light: Light, hour: number) {
  if (light !== 'auto') return light
  return hour < 6 || hour >= 20 ? 'night' : hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'dusk'
}

const seats = {
  desk: [[40, 91], [93, 91]], build: [[150, 91]],
  lounge: [[31, 163], [78, 163]], bell: [[136, 160], [169, 160]]
}
export function zone(state: State) {
  if (state === 'testing') return 'build'
  if (state === 'needs_you' || state === 'error') return 'bell'
  return state === 'idle' || state === 'done' ? 'lounge' : 'desk'
}
export function place(actors: Actor[], selected?: string) {
  const used = { desk: 0, build: 0, lounge: 0, bell: 0 }
  const placed: {actor: Actor; x: number; y: number}[] = []
  for (const actor of actors) {
    const key = zone(actor.state)
    const seat = seats[key][used[key]++]
    if (seat) placed.push({actor, x: seat[0], y: seat[1]})
    else if (actor.id === selected) placed.find(a => zone(a.actor.state) === key)!.actor = actor
  }
  return placed
}
