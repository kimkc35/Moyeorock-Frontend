import assert from 'node:assert/strict'

type Target = { kind: 'group' | 'team'; id: string }
type Application = { target: Target; title: string }
type Feed = { state: 'error' | 'empty' } | { state: 'ready'; titles: string[] }

// Separate transport errors from successful responses with no matching rows.
function inbox(target: Target, rows: Application[] | null): Feed {
  if (rows === null) return { state: 'error' }
  const titles = rows
    .filter(row => row.target.kind === target.kind && row.target.id === target.id)
    .map(row => row.title)
  return titles.length ? { state: 'ready', titles } : { state: 'empty' }
}

const group: Target = { kind: 'group', id: '7' }
const team: Target = { kind: 'team', id: '7' }
const rows = [
  { target: group, title: '모임 가입 신청' },
  { target: team, title: '팀 합류 신청' },
]
assert.deepEqual(inbox(group, rows), { state: 'ready', titles: ['모임 가입 신청'] })
assert.deepEqual(inbox(team, rows), { state: 'ready', titles: ['팀 합류 신청'] })
assert.deepEqual(inbox({ ...team, id: '8' }, rows), { state: 'empty' })
assert.deepEqual(inbox(team, []), { state: 'empty' })
assert.deepEqual(inbox(team, null), { state: 'error' })
console.log('PASS: group, team, other team, empty, error')
