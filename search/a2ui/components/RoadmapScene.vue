<script setup>
import { steps } from './sequence-lessons.mjs'
import StoryPictogram from './StoryPictogram.vue'
</script>

<template>
  <div class="roadmap-scene" role="group" aria-label="事前に部品を準備し、1画面を作る、2画面を更新する、3操作を返す、4業務を実行するという順で説明する">
    <div class="roadmap-prep"><StoryPictogram name="components" :size="36" /><span>事前の準備</span><strong>使える部品と表示する実装をアプリ側に用意</strong></div>
    <ol class="roadmap-steps"><li v-for="step in steps" :key="step.id"><div class="roadmap-step-title"><b>{{ step.id }}</b><h3>{{ step.name }}</h3></div><StoryPictogram :name="step.icon" :size="52" /><p>{{ step.detail }}</p><strong>{{ step.example }}</strong><small>{{ step.owner }}</small></li></ol>
  </div>
</template>

<style scoped>
.roadmap-scene { display: grid; grid-template-rows: 58px minmax(0, 1fr); gap: 24px; height: 100%; }
.roadmap-prep { display: flex; gap: 18px; align-items: center; border-bottom: 1px solid var(--cds-border-subtle-01); padding-bottom: 14px; font-size: 20px; }
.roadmap-prep strong { font-weight: 400; }
.roadmap-steps { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 22px; margin: 0; padding: 0; list-style: none; }
.roadmap-steps li { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; position: relative; }
.roadmap-steps li + li::before { content: '→'; position: absolute; top: 62px; left: -22px; font-size: 24px; color: var(--cds-link-primary); }
.roadmap-step-title { display: flex; gap: 10px; align-items: center; }
.roadmap-step-title b { display: grid; place-content: center; width: 30px; height: 30px; background: var(--cds-highlight); font-size: 22px; }
.roadmap-scene h3 { font-size: 22px; }
.roadmap-scene p { font-size: 20px; line-height: 1.4; }
.roadmap-steps strong { font-size: 18px; line-height: 1.5; font-weight: 400; }
.roadmap-steps small { margin-top: auto; padding-top: 6px; border-top: 1px solid var(--cds-border-subtle-01); font-size: 18px; }
</style>
