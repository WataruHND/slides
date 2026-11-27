import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { test } from 'node:test'

const module = new URL('../components/booking-example.mjs', import.meta.url)
async function example() {
  assert.ok(existsSync(module), '予約画面と通信内容に共通の予約例が必要')
  return import(module.href)
}

test('予約例の画面は参照先が存在し時刻の3候補と初期値が一致する', async () => {
  const { surfaceMessage } = await example()
  assert.equal(surfaceMessage.version, '1.0')
  const { components, dataModel } = surfaceMessage.createSurface
  const ids = new Set(components.map(c => c.id))
  assert.ok(ids.has('root'))
  assert.equal(ids.size, components.length)
  for (const c of components) {
    for (const ref of [...(c.children || []), ...(c.child ? [c.child] : [])]) assert.ok(ids.has(ref), ref)
  }
  const picker = components.find(c => c.component === 'ChoicePicker')
  assert.equal(picker.id, 'time')
  assert.equal(picker.value['@path'], '/booking/time')
  assert.deepEqual(picker.options.map(o => o.value), ['19:00', '19:30', '20:00'])
  assert.deepEqual(dataModel.booking, { date: '2026-12-04', partySize: 2, time: ['19:00'] })
})

test('確認操作は選択時点の配列値を送り後の入力変更で変わらない', async () => {
  const { makeConfirmAction } = await example()
  const selected = ['19:30']
  const result = makeConfirmAction(selected, '2026-12-04T10:00:00.000Z')
  assert.deepEqual(result, {
    version: '1.0',
    action: {
      name: 'confirm_booking', surfaceId: 'booking', sourceComponentId: 'confirm',
      timestamp: '2026-12-04T10:00:00.000Z',
      context: { date: '2026-12-04', partySize: 2, time: ['19:30'] },
    },
  })
  selected[0] = '20:00'
  assert.deepEqual(result.action.context.time, ['19:30'])
})

test('確認ボタンの定義は日付と人数と時刻を同じ予約データから参照する', async () => {
  const { surfaceMessage } = await example()
  const button = surfaceMessage.createSurface.components.find(c => c.id === 'confirm')
  assert.deepEqual(button.action.event, {
    name: 'confirm_booking', context: {
      date: { '@path': '/booking/date' }, partySize: { '@path': '/booking/partySize' },
      time: { '@path': '/booking/time' },
    },
  })
})
