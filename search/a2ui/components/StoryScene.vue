<script setup>
import { computed, toRef } from 'vue'
import { useIsSlideActive, useNav } from '@slidev/client'
import StoryPictogram from './StoryPictogram.vue'
import BookingPreview from './BookingPreview.vue'
import BookingMap from './BookingMap.vue'
import AppendixComposition from './AppendixComposition.vue'
import { useBookingState } from './booking-state.mjs'
import { bookingExample, makeConfirmAction, surfaceMessage } from './booking-example.mjs'

const props = defineProps({ kind: String, stage: { type: Number, default: 0 } })
const active = useIsSlideActive()
const { next } = useNav()
const { time, sent } = useBookingState(toRef(props, 'stage'), active)
const picker = surfaceMessage.createSurface.components.find(c => c.id === 'time')
const selectionCode = [
  `id: "${picker.id}"`,
  `component: "${picker.component}"`,
  'value: {',
  '  "@path": "/booking/time"',
  '}',
].join('\n')
const received = computed(() => sent.value ? makeConfirmAction([sent.value], '2026-12-04T10:00:00.000Z').action : null)
const actionCode = computed(() => received.value ? [
  `name: "${received.value.name}"`,
  'context: {',
  `  date: "${received.value.context.date}",`,
  '  partySize: 2,',
  `  time: ["${received.value.context.time[0]}"]`,
  '}',
].join('\n') : '')
function confirm() {
  sent.value = time.value
  if (props.stage < 1) void next()
}
</script>

<template>
  <div class="story-scene" :class="kind">
    <div v-if="kind === 'title'" class="title-illustration" role="img" aria-label="会話から予約画面へ。AIとアプリの間をデータが往復する。">
      <div class="title-symbol"><StoryPictogram name="conversation" :size="112" /><span>会話</span></div>
      <div class="title-link"><span>画面の記述</span><i aria-hidden="true"></i><span>選択と操作</span></div>
      <div class="title-symbol"><StoryPictogram name="application" :size="112" /><span>操作できる返答</span></div>
    </div>

    <div v-else-if="kind === 'example'" class="example-scene" role="group" aria-label="12月4日の夜に2人で予約したいという依頼から時刻を選ぶ予約画面が返る">
      <section class="request-scene">
        <div class="section-heading"><StoryPictogram name="user" :size="48" /><h3>利用者の依頼</h3></div>
        <p class="request-quote">12月4日の夜に<br><strong>2人で予約したい</strong></p>
        <div class="request-facts"><StoryPictogram name="calendar" :size="28" /><span>日付と人数は決まっている</span></div>
      </section>
      <div class="example-connector"><StoryPictogram name="ai" :size="56" /><p>空席を調べる</p><span class="horizontal-arrow" aria-hidden="true"></span><small>19:00 / 19:30 / 20:00</small></div>
      <div class="detail-reveal" :class="{ revealed: stage >= 1 }"><BookingPreview /></div>
    </div>

    <AppendixComposition v-else-if="kind === 'composition'" />
    <BookingMap v-else-if="kind === 'overview' || kind === 'summary'" :stage="kind === 'summary' ? 2 : stage" />

    <div v-else-if="kind === 'conversation'" class="comparison-scene" role="group" aria-label="同じ空席の候補を文章で聞き返す場合と選択欄で選ぶ場合の比較">
      <section class="conversation-panel">
        <div class="section-heading"><StoryPictogram name="conversation" :size="44" /><h3>文章でやりとりする場合</h3></div>
        <div class="chat-row"><span>利用者</span><p>何時が空いていますか</p></div>
        <div class="chat-row reply"><span>AI</span><p>19:00、19:30、20:00です</p></div>
        <div class="chat-row"><span>利用者</span><p>19時30分でお願いします</p></div>
        <p class="panel-conclusion">候補を読んで入力し直す</p>
      </section>
      <section class="detail-reveal" :class="{ revealed: stage >= 1 }">
        <div class="section-heading"><StoryPictogram name="time" :size="44" /><h3>画面から選ぶ場合</h3></div>
        <BookingPreview class="comparison-preview" />
      </section>
    </div>

    <div v-else-if="kind === 'pipeline'" class="pipeline-scene" role="group" aria-label="空席の結果を使いモデルが画面案を作る。Agent SDKが解析検証変換してA2UIメッセージを送り、アプリのCoreとAdapterが登録した部品で表示する">
      <div class="pipeline-flow">
        <section><StoryPictogram name="ai" :size="44" /><h3>モデル</h3><p>日付・人数と空席から<br>時刻欄とボタンを提案</p><small>Expressなどの生成用表現</small></section>
        <span class="flow-arrow" aria-hidden="true">→</span>
        <section><StoryPictogram name="checklist" :size="44" /><h3>Agent SDK</h3><p>解析・検証・変換</p><small>標準メッセージを作る</small></section>
        <span class="flow-arrow" aria-hidden="true">→</span>
        <section><StoryPictogram name="application" :size="44" /><h3>アプリ</h3><p>Coreで構造と値を保持<br>Adapterで部品に対応</p></section>
      </div>
      <div class="pipeline-detail">
        <section class="pipeline-catalog"><h4>アプリが先に用意する部品</h4><p><b>ChoicePicker</b> 時刻選択<br><b>Button</b> 内容確認</p><small>使える部品と関数をカタログで定義</small></section>
        <section class="wire-example detail-reveal" :class="{ revealed: stage >= 1 }"><h4>アプリへ送る内容</h4><pre>createSurface
  surfaceId: "booking"
  components: 部品一覧
  dataModel: 初期値</pre></section>
        <section class="rendered-result detail-reveal" :class="{ revealed: stage >= 2 }"><h4>登録した部品で表示</h4><div class="result-time"><StoryPictogram name="time" :size="28" /><span>19:00　19:30　20:00</span></div><div class="result-button">予約内容を確認</div></section>
      </div>
    </div>

    <div v-else-if="kind === 'binding'" class="binding-scene" role="group" aria-label="ChoicePickerの定義と予約時刻の選択欄と確認時に返る操作の対応">
      <section class="definition-panel">
        <h3>時刻欄の定義</h3><pre class="selection-code">{{ selectionCode }}</pre>
        <p class="definition-note"><b>id</b> は部品の名前<br><b>@path</b> は値の保存場所</p>
      </section>
      <section class="local-selection">
        <BookingPreview v-model="time" interactive @confirm="confirm" />
        <output aria-label="アプリ内の現在値"><span>/booking/time</span><strong>["{{ time }}"]</strong></output>
      </section>
      <section class="action-panel">
        <div class="section-heading"><StoryPictogram name="ai" :size="44" /><h3>AI側へ返る操作</h3></div>
        <div v-if="stage >= 1" class="action-result"><pre>{{ actionCode }}</pre><p class="received-value" role="status">受信した時刻　{{ sent }}</p></div>
        <div v-else class="action-wait"><p>時刻を選ぶ</p><span aria-hidden="true">↓</span><p>予約内容を確認</p><span aria-hidden="true">↓</span><p>その時点の値を返す</p></div>
      </section>
    </div>

    <div v-else-if="kind === 'execution'" class="execution-scene" role="group" aria-label="confirm_bookingで12月4日2人19時30分を受信。権限と空席を検査し、最終確定を得て予約APIを実行。成功なら予約番号R1042、満席なら別候補を返す">
      <section class="execution-input"><div class="section-heading"><StoryPictogram name="documentation" :size="48" /><h3>届いた確認操作</h3></div><code>confirm_booking</code><p>12月4日<br>2人<br><strong>19:30</strong></p></section>
      <span class="flow-arrow" aria-hidden="true">→</span>
      <section class="execution-check detail-reveal" :class="{ revealed: stage >= 1 }"><div class="section-heading"><StoryPictogram name="security" :size="48" /><h3>業務側で確認</h3></div><ul><li>本人の権限</li><li>今も空席があるか</li><li>二重送信で重複しないか</li></ul><p class="final-confirm">最終確定を得て予約APIへ</p></section>
      <span class="flow-arrow detail-reveal" :class="{ revealed: stage >= 1 }" aria-hidden="true">→</span>
      <section class="execution-result detail-reveal" :class="{ revealed: stage >= 2 }"><h3>予約APIの結果</h3><div class="booking-success"><StoryPictogram name="checklist" :size="40" /><p>予約できた<br><strong>予約番号 R1042</strong></p></div><div class="booking-full"><StoryPictogram name="repeat" :size="40" /><p>満席だった<br><span>別の候補を表示する</span></p></div></section>
    </div>

    <div v-else-if="kind === 'trial'" class="trial-scene" role="group" aria-label="12月4日2人まで決まっていれば時刻だけを聞き、食事を予約したいだけなら日付と人数も聞く。固定フォームと完了時間とやり直しを比較する">
      <section><h3>日付と人数が決まっている</h3><p class="trial-request">12月4日の夜に2人で予約したい</p><BookingPreview class="trial-preview" /></section>
      <section><h3>日付と人数が決まっていない</h3><p class="trial-request">食事を予約したい</p><BookingPreview ask-details class="trial-preview" /></section>
      <section class="trial-evaluation detail-reveal" :class="{ revealed: stage >= 1 }"><StoryPictogram name="time" :size="44" /><h3>固定フォームと比較</h3><p>同じ予約を完了する時間<br>入力のやり直し<br>画面が出るまでの待ち時間</p><strong>項目がいつも同じなら<br>固定フォームも有力</strong></section>
    </div>
  </div>
</template>
