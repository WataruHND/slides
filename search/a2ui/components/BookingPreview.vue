<script setup>
import StoryPictogram from './StoryPictogram.vue'
import { bookingExample } from './booking-example.mjs'

defineProps({
  modelValue: { type: String, default: '19:30' },
  interactive: Boolean,
  askDetails: Boolean,
})
defineEmits(['update:modelValue', 'confirm'])
</script>

<template>
  <section class="booking-preview" :aria-label="askDetails ? '日付と人数を選んで空席を調べる画面' : '12月4日に2人で予約する画面'">
    <div class="preview-heading"><StoryPictogram name="calendar" :size="32" /><strong>予約する内容</strong></div>
    <div v-if="askDetails" class="preview-questions">
      <div><span>日付</span><span class="preview-empty">日付を選ぶ</span></div>
      <div><span>人数</span><span class="preview-empty">人数を選ぶ</span></div>
    </div>
    <p v-else class="preview-conditions">{{ bookingExample.dateLabel }} <span>2人</span></p>
    <label v-if="interactive" class="preview-time">
      <span>空いている時刻</span>
      <select :value="modelValue" aria-label="予約時刻" @change="$emit('update:modelValue', $event.target.value)">
        <option v-for="time in bookingExample.times" :key="time" :value="time" :selected="time === modelValue">{{ time }}</option>
      </select>
    </label>
    <div v-else-if="!askDetails" class="preview-time">
      <span>空いている時刻</span>
      <div class="preview-options" aria-label="時刻の候補">
        <span v-for="time in bookingExample.times" :key="time" :class="{ selected: time === modelValue }">{{ time }}<b v-if="time === modelValue" aria-label="選択中">✓</b></span>
      </div>
    </div>
    <button v-if="interactive" type="button" class="preview-button" @click.stop="$emit('confirm')">予約内容を確認 <span aria-hidden="true">→</span></button>
    <div v-else class="preview-button" aria-hidden="true">{{ askDetails ? '空席を調べる' : '予約内容を確認' }}</div>
  </section>
</template>
