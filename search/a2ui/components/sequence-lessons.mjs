import { surfaceMessage } from './booking-example.mjs'
import { lessons } from './booking-lessons.mjs'
import { applyMessages, setValueAtPath } from './lesson-model.mjs'

const copy = value => JSON.parse(JSON.stringify(value))
const components = surfaceMessage.createSurface.components
const part = id => copy(components.find(c => c.id === id))
const root = children => ({ id: 'root', component: 'Column', children })
const update = components => ({ version: '1.0', updateComponents: { surfaceId: 'booking', components } })
const data = (path, value) => ({ version: '1.0', updateDataModel: { surfaceId: 'booking', path, value } })
const ready = [surfaceMessage]
const notice = { id: 'notice', component: 'Text', text: '到着が遅れる場合はお知らせください' }
const literal = { ...part('time'), value: ['19:00'] }
const literalSurface = copy(surfaceMessage)
literalSurface.createSurface.components = components.map(c => c.id === 'time' ? literal : copy(c))
const selected = data('/booking/time', ['19:30'])
const filtered = { ...part('time'), options: part('time').options.slice(1) }
const init = { direction: 'AI側 → アプリ', kind: '説明の出発点', messages: [], focus: [], marks: [] }

export const steps = [
  { id: 1, name: '画面を作る', icon: 'application', detail: '部品・並び・初期値を渡す', example: '日付・時刻欄・確認ボタン', owner: 'AI側 → アプリ' },
  { id: 2, name: '画面を更新する', icon: 'repeat', detail: '値・候補・表示項目を変える', example: '19:30へ変更し空席を更新', owner: 'AI側 → アプリ' },
  { id: 3, name: '操作を返す', icon: 'documentation', detail: '選んだ値を確認操作と返す', example: 'confirm_booking と 19:30', owner: 'アプリ → AI側' },
  { id: 4, name: '業務を実行する', icon: 'security', detail: '権限と空席を確認して予約', example: '予約API → 成功または満席', owner: '業務側 → 予約API' },
]

export const sequences = {
  build: { step: 1, frames: [
    { ...init, label: '表示する前', code: '表示領域も部品もまだない', result: 'この右側の同じ場所に、部品を順に加える。' },
    { ...init, label: '領域を作る', kind: 'createSurface の標準メッセージ', messages: lessons.create.messages,
      code: lessons.create.display, marks: ['surfaceId', 'catalogId'], result: 'bookingという表示領域を用意。部品がなければまだ空。' },
    { ...init, label: '見出しを置く', kind: 'updateComponents.components の部品定義',
      messages: [update([root(['heading']), part('heading')])], focus: ['heading'], marks: ['children', 'text'],
      code: `[
  { "id": "root", "component": "Column",
    "children": ["heading"] },
  { "id": "heading", "component": "Text",
    "text": "12月4日・2人の予約" }
]`, result: 'Columnのchildrenからheadingを参照すると、そのTextが現れる。' },
    { ...init, label: '時刻欄を加える', kind: 'updateComponents.components の追加と親更新',
      messages: [update([root(['heading', 'time']), literal])], focus: ['time'], marks: ['children', 'ChoicePicker', 'options', 'value'],
      code: `[
  { "id": "root", "component": "Column",
    "children": ["heading", "time"] },
  { "id": "time", "component": "ChoicePicker",
    "variant": "mutuallyExclusive",
    "options": [
      {"label":"19:00","value":"19:00"},
      {"label":"19:30","value":"19:30"},
      {"label":"20:00","value":"20:00"}
    ], "value": ["19:00"] }
]`, result: 'optionsが三つの候補を決め、valueが19:00を選択する。' },
    { ...init, label: '確認ボタンを加える', kind: 'updateComponents.components のボタンと親参照',
      messages: [update([root(['heading', 'time', 'confirm']), part('confirm_label'), part('confirm')])], focus: ['confirm'], marks: ['children', 'Button', 'child'],
      code: `[
  { "id": "root", "component": "Column",
    "children": ["heading", "time", "confirm"] },
  { "id": "confirm_label", "component": "Text",
    "text": "予約内容を確認" },
  { "id": "confirm", "component": "Button",
    "child": "confirm_label",
    "action": {"event": {
      "name": "confirm_booking"
    }} }
]`, result: 'ボタンと表示文を追加。押したときに返す値は3の段階で定義する。' },
  ] },
  binding: { step: 1, base: [literalSurface], frames: [
    { ...init, label: '値を直接書く', kind: 'ChoicePicker.value の定義', focus: ['time'],
      code: `"value": ["19:00"]`, marks: ['19:00'], result: '最初は部品定義の中に選択値を直接書いている。' },
    { ...init, label: 'データの値へつなぐ', kind: '部品のvalueとdataModelの対応',
      messages: [update([part('time')])], focus: ['time'], marks: ['@path', 'time'],
      code: `// ChoicePicker.value
"value": {"@path": "/booking/time"}

// createSurface.dataModel
"booking": {
  "date": "2026-12-04",
  "partySize": 2,
  "time": ["19:00"]
}`, result: '参照先の初期値も19:00なので、見た目を変えず値の管理を分けられる。', showBinding: true },
    { ...init, label: '選択すると値が変わる', direction: 'アプリ内の入力', kind: '利用者の選択で変わるローカル状態',
      local: { path: '/booking/time', value: ['19:30'] }, focus: ['time'], marks: ['19:30'], showBinding: true,
      code: `// 利用者が19:30を選択
// アプリ内の /booking/time
["19:30"]

// 部品の参照先は同じ
"value": {"@path": "/booking/time"}`,
      result: '時刻欄の選択と保存値が対応する。この入力だけではAI側へ送らない。' },
  ] },
  updates: { step: 2, base: ready, frames: [
    { ...init, label: '更新前', kind: '更新する三つの対象',
      code: '値       /booking/time\n候補     time.options\n表示文   heading.text', result: '同じ画面を保ちながら、今回変える場所だけ更新する。' },
    { ...init, label: '値を19:30へ', kind: 'updateDataModel の標準メッセージ', messages: [selected], focus: ['time'], marks: ['path', 'value'],
      code: `{ "version": "1.0",
  "updateDataModel": {
    "surfaceId": "booking",
    "path": "/booking/time",
    "value": ["19:30"]
  }
}`, result: '部品はそのまま。19:00だった選択が19:30へ変わる。' },
    { ...init, label: '候補から19:00を外す', kind: 'updateComponents.components の時刻欄', messages: [update([filtered])], focus: ['time'], marks: ['options', '19:30', '20:00'],
      code: `{
  "id": "time", "component": "ChoicePicker",
  "variant": "mutuallyExclusive",
  "options": [
    {"label":"19:30","value":"19:30"},
    {"label":"20:00","value":"20:00"}
  ],
  "value": {"@path":"/booking/time"}
}`, result: '三候補が二候補になる。前段階で選んだ19:30は維持される。' },
    { ...init, label: '表示文も変える', kind: 'updateComponents.components のText',
      messages: [update([{ ...part('heading'), text: '19時30分なら予約できます' }])], focus: ['heading'], marks: ['text'],
      code: `{
  "id": "heading",
  "component": "Text",
  "text": "19時30分なら予約できます"
}`, result: '候補も選択値も保ったまま、見出しだけを変える。' },
  ] },
  structure: { step: 2, base: ready, frames: [
    { ...init, label: '変更前', kind: 'rootのColumnが参照している部品',
      code: `"children": ["heading", "time", "confirm"]`, result: '見出し、時刻欄、確認ボタンという順に表示されている。' },
    { ...init, label: '部品だけ追加', kind: 'updateComponents.components の新しいText', messages: [update([notice])], marks: ['notice'],
      code: JSON.stringify(notice, null, 2), result: 'まだ画面は変わらない。親から参照されていない部品は表示構造に入らない。' },
    { ...init, label: '親につないで表示', kind: 'updateComponents.components の親Column',
      messages: [update([root(['heading', 'notice', 'time', 'confirm'])])], focus: ['notice'], marks: ['children', 'notice'],
      code: `{
  "id": "root", "component": "Column",
  "children": [
    "heading", "notice", "time", "confirm"
  ]
}`, result: '親のchildrenへnoticeを加えると、見出しの下に文章が現れる。' },
    { ...init, label: '同じ部品を並べ替える', kind: 'updateComponents.components の親Column',
      messages: [update([root(['time', 'heading', 'notice', 'confirm'])])], focus: ['time'], marks: ['children', 'time'],
      code: `{
  "id": "root", "component": "Column",
  "children": [
    "time", "heading", "notice", "confirm"
  ]
}`, result: 'timeを先頭にすると時刻欄が上へ移動する。追加した文章も消えない。' },
  ] },
}

// The build sequence deliberately introduces the action without context first.
sequences.build.frames[4].messages = [update([
  root(['heading', 'time', 'confirm']), part('confirm_label'),
  { ...part('confirm'), action: { event: { name: 'confirm_booking' } } },
])]

export function sequenceFrame(key, stage) {
  const sequence = sequences[key]
  if (!sequence) throw new Error('Unknown sequence: ' + key)
  const index = Math.min(sequence.frames.length - 1, Math.max(0, Math.trunc(stage) || 0))
  const messages = [...(sequence.base || []), ...sequence.frames.slice(0, index + 1).flatMap(f => f.messages || [])]
  const state = applyMessages(messages)
  for (const frame of sequence.frames.slice(0, index + 1)) if (frame.local) setValueAtPath(state.data, frame.local.path, frame.local.value)
  return { ...sequence.frames[index], state, index, step: sequence.step }
}
