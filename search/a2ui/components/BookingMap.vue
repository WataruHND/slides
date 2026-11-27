<script setup>
import StoryPictogram from './StoryPictogram.vue'
defineProps({ stage: { type: Number, default: 0 } })
</script>

<template>
  <svg class="scene-canvas booking-map" viewBox="0 0 920 340" role="img" aria-label="利用者の12月4日2人の依頼が予約アプリから予約AIへ届く。予約AIは空席APIで19時、19時30分、20時を調べ、時刻欄の記述をA2UIで返す。利用者の19時30分という確認操作がアプリからAIへ返る。">
    <StoryPictogram name="user" x="24" y="100" :size="64" />
    <text x="56" y="194" text-anchor="middle" class="node-heading">利用者</text>
    <StoryPictogram name="application" x="230" y="100" :size="64" />
    <text x="262" y="194" text-anchor="middle" class="node-heading">予約アプリ</text>
    <StoryPictogram name="ai" x="536" y="100" :size="64" />
    <text x="568" y="194" text-anchor="middle" class="node-heading">予約AI</text>
    <StoryPictogram name="calendar" x="808" y="100" :size="64" />
    <text x="840" y="194" text-anchor="middle" class="node-heading">空席API</text>
    <rect x="10" y="6" width="610" height="48" class="field" />
    <text x="28" y="37" class="map-request">依頼　12月4日の夜に2人で予約したい</text>
    <path d="M96 124H210l-10-7m10 7-10 7M304 124H516l-10-7m10 7-10 7" class="connector" />
    <text x="400" y="103" text-anchor="middle" class="small">12月4日・2人</text>
    <path d="M610 116H790l-10-7m10 7-10 7M790 150H610l10-7m-10 7 10 7" class="connector" />
    <text x="700" y="91" text-anchor="middle" class="small">空席を調べる</text>
    <text x="700" y="224" text-anchor="middle" class="small">19:00 / 19:30 / 20:00</text>
    <text x="568" y="252" text-anchor="middle" class="small">モデル・SDK・ツール呼出処理</text>
    <g class="detail-reveal" :class="{ revealed: stage >= 1 }">
      <path d="M532 278H302l12-8m-12 8 12 8" class="connector" />
      <rect x="184" y="210" width="224" height="42" class="accent-fill" />
      <text x="200" y="238" class="small">時刻欄・3候補・確認ボタン</text>
      <text x="414" y="302" text-anchor="middle" class="small">A2UI　画面の記述</text>
    </g>
    <g class="detail-reveal" :class="{ revealed: stage >= 2 }">
      <path d="M110 278H176l-10-7m10 7-10 7M304 320H532l-10-7m10 7-10 7" class="connector" />
      <text x="20" y="250" class="small">19:30を選んで確認</text>
      <text x="666" y="320" text-anchor="middle" class="small">A2UI　confirm_booking</text>
    </g>
  </svg>
</template>
