import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { test } from 'node:test'

async function load() {
  const file = new URL('../components/sequence-lessons.mjs', import.meta.url)
  assert.ok(existsSync(file), '4枚の連続した説明が必要')
  return import(file)
}

test('画面を作る系列は領域から部品へ順に増えて途中で消えない', async () => {
  const { sequenceFrame } = await load()
  assert.equal(sequenceFrame('build', 0).state.id, '')
  assert.equal(sequenceFrame('build', 1).state.id, 'booking')
  assert.deepEqual(Object.keys(sequenceFrame('build', 1).state.components), [])
  assert.deepEqual(sequenceFrame('build', 2).state.components.root.children, ['heading'])
  assert.deepEqual(sequenceFrame('build', 3).state.components.root.children, ['heading', 'time'])
  assert.deepEqual(sequenceFrame('build', 4).state.components.root.children, ['heading', 'time', 'confirm'])
})

test('固定値からデータ参照に変えても選択を保ち入力はローカルに反映する', async () => {
  const { sequenceFrame } = await load()
  assert.deepEqual(sequenceFrame('binding', 0).state.components.time.value, ['19:00'])
  const referenced = sequenceFrame('binding', 1)
  assert.deepEqual(referenced.state.components.time.value, { '@path': '/booking/time' })
  assert.deepEqual(referenced.state.data.booking.time, ['19:00'])
  const edited = sequenceFrame('binding', 2)
  assert.deepEqual(edited.state.data.booking.time, ['19:30'])
  assert.equal(edited.direction, 'アプリ内の入力')
})

test('値から候補への更新では前の選択値と部品構造が維持される', async () => {
  const { sequenceFrame } = await load()
  const selected = sequenceFrame('updates', 1).state
  const filtered = sequenceFrame('updates', 2).state
  assert.deepEqual(selected.data.booking.time, ['19:30'])
  assert.deepEqual(filtered.data.booking.time, ['19:30'])
  assert.deepEqual(filtered.components.time.options.map(o => o.value), ['19:30', '20:00'])
  assert.deepEqual(filtered.components.root, selected.components.root)
  assert.equal(sequenceFrame('updates', 3).state.components.heading.text, '19時30分なら予約できます')
  assert.deepEqual(sequenceFrame('updates', 3).state.components.time, filtered.components.time)
})

test('未参照から表示と並べ替えへ進んでも追加した部品を残す', async () => {
  const { sequenceFrame } = await load()
  const orphan = sequenceFrame('structure', 1).state
  assert.ok(orphan.components.notice)
  assert.ok(!orphan.components.root.children.includes('notice'))
  assert.deepEqual(sequenceFrame('structure', 2).state.components.root.children, ['heading', 'notice', 'time', 'confirm'])
  assert.deepEqual(sequenceFrame('structure', 3).state.components.root.children, ['time', 'heading', 'notice', 'confirm'])
})

test('どの段階から戻っても初期値と表示順を正しく再現できる', async () => {
  const { sequences, sequenceFrame } = await load()
  for (const [key, sequence] of Object.entries(sequences)) {
    const first = sequenceFrame(key, 0).state
    const end = sequenceFrame(key, sequence.frames.length - 1).state
    if (end.data.booking) end.data.booking.time = ['99:99']
    assert.deepEqual(sequenceFrame(key, 0).state, first)
    assert.equal(sequenceFrame(key, 999).label, sequence.frames.at(-1).label)
    assert.equal(sequenceFrame(key, -1).label, sequence.frames[0].label)
  }
})
