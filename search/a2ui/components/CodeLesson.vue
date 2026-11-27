<script setup>
import { computed, ref, watch } from 'vue'
import { useIsSlideActive } from '@slidev/client'
import LessonPreview from './LessonPreview.vue'
import { lessons, lessonState } from './booking-lessons.mjs'
import { resolveAction, setValueAtPath } from './lesson-model.mjs'

const props = defineProps({ lesson: String, stage: { type: Number, default: 0 } })
const active = useIsSlideActive()
const definition = computed(() => lessons[props.lesson])
const state = ref(lessonState(props.lesson, 0))
const action = ref(null)
watch([() => props.lesson, () => props.stage, active], () => {
  state.value = lessonState(props.lesson, definition.value.interactive ? 1 : props.stage)
  action.value = null
}, { immediate: true })
const code = computed(() => {
  if (props.lesson === 'action') {
    if (!action.value) return `{
  "action": {
    "name": "confirm_booking",
    "context": { … }
  }
}`
    const value = action.value.action
    return [
      '{ "version": "1.0",',
      '  "action": {',
      `    "name": "${value.name}",`,
      `    "surfaceId": "${value.surfaceId}",`,
      `    "sourceComponentId": "${value.sourceComponentId}",`,
      `    "timestamp": "${value.timestamp}",`,
      '    "context": {',
      `      "date": "${value.context.date}", "partySize": ${value.context.partySize},`,
      `      "time": ${JSON.stringify(value.context.time)}`,
      '    }',
      '  }',
      '}',
    ].join('\n')
  }
  return definition.value.display || definition.value.code
})
function input({ path, value }) { if (path) setValueAtPath(state.value.data, path, value) }
function submit(id) { action.value = resolveAction(state.value, id, '2026-12-04T10:00:00.000Z') }
</script>

<template>
  <div class="code-lesson" :class="['lesson-' + lesson, { applied: stage >= 1 }]">
    <div class="lesson-location"><span>{{ definition.location }}</span><strong>{{ definition.interactive ? (action ? '確認後' : '確認前') : stage >= 1 ? '変更後' : '変更前' }}</strong></div>
    <div class="lesson-columns">
      <section class="lesson-code-panel"><h3>{{ definition.kind }}</h3><pre>{{ code }}</pre></section>
      <section class="lesson-ui-panel"><h3>{{ definition.interactive ? '時刻を選んで確認する' : stage >= 1 ? definition.afterLabel : definition.before }}</h3>
        <LessonPreview :state="state" :alternate="lesson === 'theme' && stage >= 1" :interactive="!!definition.interactive" @input="input" @action="submit" />
        <p class="lesson-result-label" v-if="definition.interactive && action" role="status">送信した時刻 {{ action.action.context.time[0] }}</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.code-lesson { display: grid; grid-template-rows: 26px minmax(0, 1fr); gap: 6px; height: 100%; }
.lesson-location { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--cds-border-subtle-01); padding-bottom: 8px; font-size: 18px; }
.lesson-location strong { font-weight: 600; }
.lesson-columns { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 26px; min-height: 0; }
.lesson-code-panel, .lesson-ui-panel { min-width: 0; }
.lesson-code-panel h3, .lesson-ui-panel h3 { font-size: 20px; line-height: 1.4; margin: 0 0 12px; }
.lesson-code-panel pre { font: 18px/1.22 'IBM Plex Mono', monospace; margin: 0; padding: 8px 12px; color: var(--cds-text-primary); background: var(--cds-layer-01); white-space: pre-wrap; overflow-wrap: anywhere; }
.lesson-code-panel pre, .lesson-ui-panel .lesson-preview { box-sizing: border-box; }
.lesson-ui-panel .lesson-result-label { margin-top: 8px; font-size: 18px; line-height: 1.4; }
.lesson-ui-panel :deep(.lesson-preview) { padding: 10px 12px; }
.lesson-ui-panel :deep(.lesson-window-title) { margin-bottom: 10px; padding-bottom: 6px; }
.lesson-ui-panel :deep(.lesson-column) { gap: 8px; }
.lesson-ui-panel :deep(.lesson-window-title) { display: none; }
.lesson-ui-panel :deep(.lesson-option-list) { font-size: 18px; line-height: 1.2; }
.lesson-ui-panel :deep(.lesson-picker) { line-height: 1.2; }
.lesson-ui-panel :deep(.lesson-heading-text) { font-size: 22px; line-height: 1.25; }
.lesson-ui-panel :deep(.lesson-picker) { gap: 6px; font-size: 20px; }
.lesson-ui-panel :deep(select) { padding-top: 6px; padding-bottom: 6px; font-size: 22px; }
.lesson-ui-panel :deep(.lesson-confirm) { padding-top: 8px; padding-bottom: 8px; }
.lesson-ui-panel .lesson-outcome { margin: 12px 0 0; padding-left: 10px; border-left: 3px solid var(--cds-link-primary); font-size: 18px; line-height: 1.45; }
.lesson-create .lesson-code-panel pre { font-size: 18px; line-height: 1.4; }
.lesson-action .lesson-code-panel pre { line-height: 1.15; }
.lesson-action .lesson-columns { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
</style>
