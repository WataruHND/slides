import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createSSRApp, effectScope, h, nextTick, ref } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { createServer } from 'vite'
import vue from '@vitejs/plugin-vue'

test('共通ピクトグラムは指定寸法で描画され未知の名前でも落ちない', async () => {
  const component = new URL('../components/StoryPictogram.vue', import.meta.url)
  assert.ok(existsSync(component), '共通ピクトグラムコンポーネントが必要')
  const server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    configFile: false,
    cacheDir: fileURLToPath(new URL('../node_modules/.vite-readability-tests', import.meta.url)),
    plugins: [vue()],
    server: { middlewareMode: true },
    appType: 'custom',
  })
  try {
    for (const filename of ['BookingPreview.vue', 'BookingMap.vue']) {
      assert.ok(existsSync(new URL('../components/' + filename, import.meta.url)), filename + 'が必要')
    }
    const { default: Preview } = await server.ssrLoadModule('/components/BookingPreview.vue')
    const preview = await renderToString(createSSRApp({ render: () => h(Preview, { interactive: true, modelValue: '19:30' }) }))
    assert.match(preview, /12月4日/)
    assert.match(preview, /2人/)
    assert.match(preview, /<select[^>]*aria-label="予約時刻"/)
    assert.match(preview, /value="19:30" selected/)
    assert.match(preview, /予約内容を確認/)
    const { default: Map } = await server.ssrLoadModule('/components/BookingMap.vue')
    const map = await renderToString(createSSRApp({ render: () => h(Map, { stage: 2 }) }))
    for (const role of ['利用者', '予約アプリ', '予約AI', '空席API', '19:30', 'confirm_booking']) assert.ok(map.includes(role), role)
    assert.match(map, /role="img"/)
    assert.ok(existsSync(new URL('../components/LessonPreview.vue', import.meta.url)), 'メッセージに対応するプレビューが必要')
    const { default: LessonPreview } = await server.ssrLoadModule('/components/LessonPreview.vue')
    const { lessonState } = await import('../components/booking-lessons.mjs')
    for (const [lesson, stage, expected] of [['value', 0, '19:00'], ['value', 1, '19:30'], ['text', 1, '19時30分なら予約できます']]) {
      const html = await renderToString(createSSRApp({ render: () => h(LessonPreview, { state: lessonState(lesson, stage) }) }))
      assert.ok(html.includes(expected), `${lesson}/${stage}`)
      if (lesson === 'value') assert.match(html, new RegExp('value="' + expected + '" selected'))
    }
    const orphan = await renderToString(createSSRApp({ render: () => h(LessonPreview, { state: lessonState('orphan', 1) }) }))
    assert.ok(!orphan.includes('到着が遅れる場合'))
    const added = await renderToString(createSSRApp({ render: () => h(LessonPreview, { state: lessonState('add', 1) }) }))
    assert.ok(added.includes('到着が遅れる場合'))
    const unknown = await renderToString(createSSRApp({ render: () => h(LessonPreview, { state: lessonState('unknown', 1) }) }))
    assert.ok(unknown.includes('未登録の部品'))
    const { default: Pictogram } = await server.ssrLoadModule('/components/StoryPictogram.vue')
    for (const name of ['ai', 'application', 'user', 'conversation', 'calendar', 'time', 'documentation', 'security', 'checklist', 'repeat', 'code', 'components']) {
      const html = await renderToString(createSSRApp({ render: () => h(Pictogram, { name, size: 80 }) }))
      assert.match(html, /width="80"/)
      assert.match(html, /height="80"/)
      assert.match(html, /aria-hidden="true"/)
      assert.match(html, /<path[^>]+d="[^"]+"/)
      assert.doesNotMatch(html, /<script|<image|https?:/)
    }
    const html = await renderToString(createSSRApp({ render: () => h(Pictogram, { name: 'missing' }) }))
    assert.match(html, /<svg/)
    assert.doesNotMatch(html, /<path/)
  } finally {
    await server.close()
  }
})

// Removing active-state tracking must fail: returning at the sent stage
// needs a snapshot that does not follow subsequent input edits.
test('送信段階への再入場で値を復元し送信後の入力は受信値を変えない', async () => {
  const module = new URL('../components/booking-state.mjs', import.meta.url)
  assert.ok(existsSync(module), '送信状態を管理する実装が必要')
  const { useBookingState } = await import(module.href)
  const stage = ref(0)
  const active = ref(true)
  const scope = effectScope()
  const { time, sent } = scope.run(() => useBookingState(stage, active))
  try {
    assert.equal(time.value, '19:00')
    assert.equal(sent.value, '')
    time.value = '19:30'
    stage.value = 1
    await nextTick()
    assert.equal(sent.value, '19:30')
    time.value = '20:00'
    await nextTick()
    assert.equal(sent.value, '19:30')
    active.value = false
    await nextTick()
    assert.equal(time.value, '19:00')
    assert.equal(sent.value, '')
    active.value = true
    await nextTick()
    assert.equal(sent.value, '19:00')
    stage.value = 0
    await nextTick()
    assert.equal(sent.value, '')
  } finally {
    scope.stop()
  }
})
