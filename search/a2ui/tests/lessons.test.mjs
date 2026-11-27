import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { test } from 'node:test'

const modelFile = new URL('../components/lesson-model.mjs', import.meta.url)
const lessonsFile = new URL('../components/booking-lessons.mjs', import.meta.url)
async function modules() {
  assert.ok(existsSync(modelFile), 'メッセージと画面を結ぶ教材モデルが必要')
  assert.ok(existsSync(lessonsFile), 'コードと変更前後の共通教材が必要')
  return { ...await import(modelFile), ...await import(lessonsFile) }
}

test('データ更新は同じ部品の選択値だけを変更し初期状態を壊さない', async () => {
  const { lessonState, resolveValue } = await modules()
  const before = lessonState('value', 0)
  const after = lessonState('value', 1)
  assert.deepEqual(resolveValue(after, after.components.time.value), ['19:30'])
  assert.deepEqual(resolveValue(before, before.components.time.value), ['19:00'])
  assert.deepEqual(after.components, before.components)
  assert.deepEqual(lessonState('value', 0), before)
})

test('文字候補追加順序のコードはそれぞれ対応する画面要素だけを変更する', async () => {
  const { lessonState } = await modules()
  assert.equal(lessonState('text', 1).components.heading.text, '19時30分なら予約できます')
  assert.deepEqual(lessonState('options', 1).components.time.options.map(o => o.value), ['19:30', '20:00'])
  assert.deepEqual(lessonState('options', 1).data.booking.time, ['19:30'])
  const added = lessonState('add', 1)
  assert.equal(added.components.notice.text, '到着が遅れる場合はお知らせください')
  assert.deepEqual(added.components.root.children, ['heading', 'notice', 'time', 'confirm'])
  const reordered = lessonState('reorder', 1)
  assert.deepEqual(reordered.components.root.children, ['time', 'heading', 'confirm'])
  assert.deepEqual(reordered.components.time, lessonState('reorder', 0).components.time)
})

test('新しい部品だけ送っても親のchildrenへ追加しなければ表示構造に入らない', async () => {
  const { lessonState } = await modules()
  const state = lessonState('orphan', 1)
  assert.equal(state.components.notice.component, 'Text')
  assert.ok(!state.components.root.children.includes('notice'))
})

test('操作は現在の入力を解決して独立したスナップショットを作る', async () => {
  const { lessonState, resolveAction, setValueAtPath } = await modules()
  const state = lessonState('initial', 1)
  setValueAtPath(state.data, '/booking/time', ['19:30'])
  const action = resolveAction(state, 'confirm', '2026-12-04T10:00:00.000Z')
  assert.deepEqual(action.action.context, { date: '2026-12-04', partySize: 2, time: ['19:30'] })
  assert.equal(action.action.name, 'confirm_booking')
  assert.equal(action.action.surfaceId, 'booking')
  assert.equal(action.action.sourceComponentId, 'confirm')
  setValueAtPath(state.data, '/booking/time', ['20:00'])
  assert.deepEqual(action.action.context.time, ['19:30'])
})

test('教材のコードは実際に適用するメッセージと一致し参照先が存在する', async () => {
  const { lessons, lessonState } = await modules()
  for (const [key, lesson] of Object.entries(lessons)) {
    if (lesson.messages) assert.deepEqual(JSON.parse(lesson.code), lesson.messages.length === 1 ? lesson.messages[0] : lesson.messages, key)
    const state = lessonState(key, 1)
    for (const c of Object.values(state.components)) {
      for (const id of [...(c.children || []), ...(c.child ? [c.child] : [])]) assert.ok(state.components[id], `${key}: ${id}`)
    }
  }
})

test('標準メッセージとして表示するJSONをそのまま適用して同じ結果になる', async () => {
  const { lessons, applyMessages, lessonState } = await modules()
  for (const key of ['create', 'value', 'reorder']) {
    const lesson = lessons[key]
    const displayed = JSON.parse(lesson.display || lesson.code)
    assert.deepEqual(applyMessages([...lesson.base, displayed]), lessonState(key, 1), key)
    if (key === 'create') assert.equal(displayed.createSurface.catalogId, lesson.messages[0].createSurface.catalogId)
  }
})

test('見た目比較に表示する部品定義はプレビューへ届く完全な定義と一致する', async () => {
  const { lessons, lessonState } = await modules()
  assert.deepEqual(JSON.parse(lessons.theme.display), lessonState('theme', 1).components.time)
})

test('サポート外のメッセージを黙って適用成功にしない', async () => {
  const { applyMessages } = await modules()
  assert.throws(() => applyMessages([{ version: '1.0', deleteSurface: { surfaceId: 'booking' } }]), /Unsupported/)
})
