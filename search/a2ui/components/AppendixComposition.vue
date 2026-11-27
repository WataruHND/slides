<script setup>
import StoryPictogram from './StoryPictogram.vue'
import BookingPreview from './BookingPreview.vue'
</script>

<template>
  <div class="composition-scene" role="group" aria-label="アプリが事前に部品と表示実装を用意し、AIが会話に合わせて部品、並び、値、操作を指定する。完成したデザインシステムは必須ではない。">
    <section class="composition-prepared">
      <div class="section-heading"><StoryPictogram name="components" :size="44" /><h3>事前に用意するもの</h3></div>
      <div class="prepared-part"><StoryPictogram name="time" :size="32" /><span>選択欄 <code>ChoicePicker</code></span></div>
      <div class="prepared-part"><StoryPictogram name="checklist" :size="32" /><span>ボタン <code>Button</code></span></div>
      <div class="prepared-part"><StoryPictogram name="application" :size="32" /><span>縦に並べる枠 <code>Column</code></span></div>
      <p class="composition-note">使える部品の定義と<br>実際に表示する実装</p>
    </section>
    <section class="composition-generated">
      <div class="section-heading"><StoryPictogram name="ai" :size="44" /><h3>会話に合わせて指定</h3></div>
      <p class="composition-request">12月4日の夜に<br>2人で予約したい</p>
      <ul><li>部品の種類と並べ方</li><li>表示する値と選択肢</li><li>確認したら何を返すか</li></ul>
      <p class="composition-note">部品自体の実装を<br>毎回AIが作るのではない</p>
    </section>
    <section class="composition-result"><h3>アプリの部品で表示</h3><BookingPreview /></section>
  </div>
</template>

<style scoped>
.composition-scene { display: grid; grid-template-columns: 292px 292px minmax(0, 1fr); gap: 22px; height: 100%; align-items: start; }
.composition-scene .section-heading { gap: 12px; }
.composition-scene h3 { font-size: 22px; }
.prepared-part { display: flex; gap: 10px; align-items: center; margin: 14px 0; font-size: 20px; line-height: 1.3; }
.prepared-part code { display: inline; font-size: 18px; }
.composition-scene .composition-request { margin: 0 0 14px; padding: 12px 14px; background: var(--cds-highlight); font-size: 22px; line-height: 1.4; }
.composition-generated ul { margin: 0; padding-left: 24px; list-style: disc; font-size: 20px; line-height: 1.5; }
.composition-scene .composition-generated li { margin: 0; padding: 0; line-height: 1.4; }
.composition-scene .composition-note { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--cds-border-subtle-01); font-size: 18px; line-height: 1.4; }
.composition-result > h3 { margin-bottom: 14px; }
.composition-result :deep(.booking-preview) { padding: 12px 14px; }
.composition-result :deep(.preview-options > span) { padding: 8px 6px; font-size: 18px; }
.composition-result :deep(.preview-button) { padding: 10px; font-size: 18px; }
</style>
