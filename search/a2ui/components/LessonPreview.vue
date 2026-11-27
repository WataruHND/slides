<script setup>
import { computed, defineComponent, h, TransitionGroup } from 'vue'
import { resolveValue } from './lesson-model.mjs'

const props = defineProps({ state: { type: Object, required: true }, alternate: Boolean, interactive: Boolean, focus: { type: Array, default: () => [] } })
const emit = defineEmits(['input', 'action'])
const rootExists = computed(() => !!props.state.components.root)
const Tree = defineComponent({
  name: 'LessonComponentTree',
  props: { id: String, trail: { type: Array, default: () => [] } },
  setup(node) {
    return () => {
      const c = props.state.components[node.id]
      if (!c || node.trail.includes(node.id)) return h('span', { class: 'lesson-missing' }, '参照先がありません')
      const child = id => h(Tree, { id, trail: [...node.trail, node.id], key: id })
      const highlighted = props.focus.includes(c.id) ? 'lesson-focused' : ''
      if (c.component === 'Column') return h(TransitionGroup, { tag: 'div', name: 'lesson-part', class: 'lesson-column', 'data-component-id': c.id }, () => (c.children || []).map(child))
      if (c.component === 'Text') return h('p', { class: [c.id === 'heading' ? 'lesson-heading-text' : c.id === 'notice' ? 'lesson-notice-text' : 'lesson-body-text', highlighted], 'data-component-id': c.id }, String(resolveValue(props.state, c.text) ?? ''))
      if (c.component === 'ChoicePicker') {
        const selected = resolveValue(props.state, c.value) || []
        return h('label', { class: ['lesson-picker', highlighted], 'data-component-id': c.id }, [
          h('span', '空いている時刻'),
          h('select', {
            value: selected[0], 'aria-label': '予約時刻', disabled: !props.interactive,
            onChange: event => emit('input', { path: c.value?.['@path'], value: [event.target.value] }),
          }, (c.options || []).map(option => h('option', { value: option.value, selected: selected.includes(option.value) }, option.label))),
          h('small', { class: 'lesson-option-list' }, '候補 ' + c.options.map(o => o.label).join(' / ')),
        ])
      }
      if (c.component === 'Button') return h('button', {
        type: 'button', class: ['lesson-confirm', highlighted], 'data-component-id': c.id, disabled: !props.interactive,
        onClick: event => { event.stopPropagation(); emit('action', c.id) },
      }, [child(c.child)])
      return h('div', { class: 'lesson-unsupported', role: 'status' }, ['未登録の部品', h('code', c.component)])
    }
  },
})
</script>

<template>
  <div class="lesson-preview" :class="{ 'alternate-theme': alternate }" role="group" aria-label="A2UIメッセージに対応する予約画面">
    <div class="lesson-window-title"><span>予約アプリ</span><small v-if="state.id">surfaceId: {{ state.id }}</small></div>
    <div v-if="!state.id" class="lesson-empty">予約の表示領域はまだない</div>
    <div v-else-if="!rootExists" class="lesson-empty">表示領域 booking<br>部品はまだない</div>
    <Tree v-else id="root" />
  </div>
</template>

<style scoped lang="scss">
@use '@carbon/styles/scss/motion';
.lesson-preview { background: var(--cds-layer-01); padding: 16px; color: var(--cds-text-primary); font-size: 22px; line-height: 1.35; }
.lesson-window-title { display: flex; gap: 8px; flex-wrap: wrap; justify-content: space-between; border-bottom: 1px solid var(--cds-border-subtle-01); padding-bottom: 10px; margin-bottom: 16px; font-size: 20px; }
.lesson-window-title small { font: 18px/1.5 'IBM Plex Mono', monospace; }
.lesson-empty { display: grid; min-height: 150px; place-content: center; text-align: center; font-size: 22px; line-height: 1.6; }
.lesson-preview :deep(.lesson-column) { display: flex; flex-direction: column; gap: 16px; }
.lesson-preview :deep(.lesson-heading-text) { margin: 0; font-size: 24px; font-weight: 600; line-height: 1.35; }
.lesson-preview :deep(.lesson-notice-text) { margin: 0; padding-left: 10px; border-left: 3px solid var(--cds-link-primary); font-size: 18px; line-height: 1.5; }
.lesson-preview :deep(.lesson-picker) { display: grid; gap: 8px; font-size: 22px; line-height: 1.35; }
.lesson-preview :deep(select) { width: 100%; padding: 9px 12px; border: 0; border-bottom: 1px solid var(--cds-border-strong-01); background: var(--cds-background); color: var(--cds-text-primary); opacity: 1; font: 24px/1.3 'IBM Plex Sans JP', sans-serif; }
.lesson-preview :deep(.lesson-option-list) { font-size: 18px; line-height: 1.4; }
.lesson-preview :deep(.lesson-confirm) { display: block; width: 100%; padding: 12px; border: 0; background: var(--cds-button-primary, #0f62fe); color: var(--cds-text-on-color, #fff); opacity: 1; text-align: left; }
.lesson-preview :deep(.lesson-confirm p) { margin: 0; font: 20px/1.4 'IBM Plex Sans JP', sans-serif; color: inherit; }
.lesson-preview :deep(.lesson-unsupported) { padding: 20px 8px; font-size: 22px; line-height: 1.6; }
.lesson-preview :deep(.lesson-unsupported code) { display: block; font: 18px/1.5 'IBM Plex Mono', monospace; overflow-wrap: anywhere; }
.alternate-theme { border: 2px solid var(--cds-border-strong-01); background: var(--cds-background); }
.alternate-theme :deep(select) { border: 1px solid var(--cds-border-strong-01); border-radius: 8px; }
.alternate-theme :deep(.lesson-confirm) { border-radius: 24px; background: var(--cds-text-primary); }
.lesson-preview :deep(.lesson-column) { position: relative; }
.lesson-preview :deep(.lesson-focused) { outline: 2px solid var(--cds-link-primary); outline-offset: 3px; }
.lesson-preview :deep(.lesson-part-move), .lesson-preview :deep(.lesson-part-enter-active), .lesson-preview :deep(.lesson-part-leave-active) { transition: transform motion.$duration-slow-01 motion.motion(standard, expressive), opacity motion.$duration-moderate-02 motion.motion(entrance, productive); }
.lesson-preview :deep(.lesson-part-enter-from), .lesson-preview :deep(.lesson-part-leave-to) { opacity: 0; transform: translateX(-22px); }
.lesson-preview :deep(.lesson-part-leave-active) { position: absolute; width: 100%; }
@media (prefers-reduced-motion: reduce) { .lesson-preview :deep(*) { transition: none !important; animation: none !important; } }
</style>
