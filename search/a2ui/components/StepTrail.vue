<script setup>
import { steps } from './sequence-lessons.mjs'
defineProps({ current: { type: Number, default: 0 } })
</script>

<template>
  <nav class="step-trail" aria-label="説明の4段階">
    <ol><li v-for="step in steps" :key="step.id" :class="{ current: current === step.id }" :aria-current="current === step.id ? 'step' : undefined"><span>{{ step.id }}</span>{{ step.name }}</li></ol>
  </nav>
</template>

<style scoped>
.step-trail { min-width: 0; height: 100%; }
.step-trail ol { display: flex; gap: 16px; align-items: center; margin: 0; padding: 0; list-style: none; height: 100%; }
.step-trail li { display: flex; gap: 8px; align-items: center; padding: 2px 0 4px; color: var(--cds-text-secondary); font-size: 18px; line-height: 1.2; border-bottom: 3px solid transparent; white-space: nowrap; }
.step-trail li.current { color: var(--cds-text-primary); border-bottom-color: var(--cds-link-primary); font-weight: 600; }
.step-trail li span { display: inline-grid; place-content: center; width: 22px; height: 22px; border: 1px solid currentColor; font-size: 16px; }
</style>
