<script setup>
import { computed } from 'vue'
import LessonPreview from './LessonPreview.vue'
import { sequences, sequenceFrame } from './sequence-lessons.mjs'
const props = defineProps({ sequence: String, stage: { type: Number, default: 0 } })
const sequence = computed(() => sequences[props.sequence])
const frame = computed(() => sequenceFrame(props.sequence, props.stage))
const lines = computed(() => frame.value.code.split('\n').map(text => ({ text, highlighted: frame.value.marks.some(mark => text.includes(mark)) })))
</script>

<template>
  <div class="sequence-lesson" :class="'sequence-' + $props.sequence">
    <ol class="sequence-phases" aria-label="このページの説明段階"><li v-for="(phase, index) in sequence.frames" :key="phase.label" :class="{ active: index === frame.index, passed: index < frame.index }" :aria-current="index === frame.index ? 'step' : undefined">{{ phase.label }}</li></ol>
    <div class="sequence-columns">
      <section class="sequence-code"><div class="sequence-code-heading"><span>{{ frame.direction }}</span><h3>{{ frame.kind }}</h3></div><pre><span v-for="(line, index) in lines" :key="index" :class="{ 'active-code-line': line.highlighted }">{{ line.text || ' ' }}</span></pre></section>
      <section class="sequence-ui"><h3>利用者に見える同じ予約画面</h3><LessonPreview :state="frame.state" :focus="frame.focus" /><output v-if="frame.showBinding" class="sequence-binding"><span>/booking/time</span><strong>{{ JSON.stringify(frame.state.data.booking.time) }}</strong></output></section>
    </div>
    <p class="sequence-result" role="status">{{ frame.result }}</p>
  </div>
</template>

<style scoped lang="scss">
@use '@carbon/styles/scss/motion';
.sequence-lesson { display: grid; grid-template-rows: 30px minmax(0, 1fr) 30px; gap: 8px; height: 100%; }
.sequence-phases { display: flex; gap: 0; align-items: center; margin: 0; padding: 0; list-style: none; border-bottom: 1px solid var(--cds-border-subtle-01); }
.sequence-phases li { position: relative; padding: 0 13px 6px 0; margin-right: 12px; font-size: 18px; line-height: 1.2; color: var(--cds-text-secondary); white-space: nowrap; }
.sequence-phases li:not(:last-child)::after { content: '›'; position: absolute; right: -1px; }
.sequence-phases li.active { color: var(--cds-text-primary); font-weight: 600; border-bottom: 3px solid var(--cds-link-primary); }
.sequence-columns { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 26px; min-height: 0; }
.sequence-code, .sequence-ui { min-width: 0; }
.sequence-code-heading { display: flex; flex-direction: column; gap: 4px; height: 52px; }
.sequence-code-heading > span { font-size: 18px; color: var(--cds-text-secondary); }
.sequence-code-heading h3, .sequence-ui h3 { font-size: 20px; line-height: 1.3; margin: 0; }
.sequence-ui > h3 { height: 52px; padding-top: 4px; }
.sequence-code pre { margin: 0; padding: 8px 10px; background: var(--cds-layer-01); color: var(--cds-text-primary); font: 18px/1.2 'IBM Plex Mono', monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
.sequence-code pre > span { display: block; min-height: 21.6px; padding-left: 8px; border-left: 3px solid transparent; }
.sequence-code .active-code-line { background: var(--cds-highlight); border-left-color: var(--cds-link-primary); }
.sequence-ui :deep(.lesson-preview) { padding: 10px 12px; }
.sequence-ui :deep(.lesson-window-title) { display: none; }
.sequence-ui :deep(.lesson-column) { gap: 9px; }
.sequence-ui :deep(.lesson-heading-text) { font-size: 22px; line-height: 1.25; }
.sequence-ui :deep(.lesson-picker) { gap: 5px; font-size: 20px; line-height: 1.2; }
.sequence-ui :deep(select) { padding: 6px 12px; font-size: 22px; }
.sequence-ui :deep(.lesson-option-list) { font-size: 18px; line-height: 1.2; }
.sequence-ui :deep(.lesson-confirm) { padding: 8px 12px; }
.sequence-ui :deep(.lesson-notice-text) { font-size: 18px; line-height: 1.35; }
.sequence-lesson .sequence-result { margin: 0; font-size: 18px; line-height: 1.4; padding-left: 10px; border-left: 3px solid var(--cds-link-primary); }
.sequence-binding { display: flex; gap: 14px; flex-wrap: wrap; padding: 8px 12px; background: var(--cds-highlight); font: 18px/1.3 'IBM Plex Mono', monospace; }
</style>
