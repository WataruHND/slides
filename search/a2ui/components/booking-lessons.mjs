import { surfaceMessage } from './booking-example.mjs'
import { applyMessages } from './lesson-model.mjs'

const clone = v => JSON.parse(JSON.stringify(v))
const all = surfaceMessage.createSurface.components
const part = id => clone(all.find(c => c.id === id))
const update = components => ({ version: '1.0', updateComponents: { surfaceId: 'booking', components } })
const data = (path, value) => ({ version: '1.0', updateDataModel: { surfaceId: 'booking', path, value } })
const create = components => ({ version: '1.0', createSurface: { surfaceId: 'booking', catalogId: surfaceMessage.createSurface.catalogId, components } })
const root = children => ({ id: 'root', component: 'Column', children })
const notice = { id: 'notice', component: 'Text', text: '到着が遅れる場合はお知らせください' }
const ready = [surfaceMessage]
const selected = [...ready, data('/booking/time', ['19:30'])]

// Every full message is available as valid JSON. Large messages show a labelled
// component excerpt on the slide instead of reducing the code font size.
const define = (base, messages, meta) => ({ base, messages, code: JSON.stringify(messages.length === 1 ? messages[0] : messages, null, 2), ...meta })
export const lessons = {
  react: {
    base: [], after: ready, location: 'アプリ側の受信と描画', kind: 'アプリのReactコードの主要部分',
    display: `const [processor] = useState(() =>\n  new MessageProcessor([basicCatalog])\n);\n\n// 受信したメッセージを渡す\nprocessor.processMessages(messages);\n\n// 取得したsurfaceを表示する\n<A2uiSurface surface={surface} />`,
    before: '表示領域はまだない', afterLabel: 'メッセージから予約画面を表示',
    takeaway: '受信・状態管理・描画をつなぐ。モデルをブラウザで動かすコードではない。',
  },
  create: define([], [create([])], {
    location: 'AI側 → アプリ　表示領域を用意', kind: 'createSurfaceの標準メッセージ',
    display: `{
  "version": "1.0",
  "createSurface": {
    "surfaceId": "booking",
    "catalogId":
      "https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json"
  }
}`,
    before: '表示領域はまだない', afterLabel: 'bookingという領域を作成', takeaway: '領域を作るだけでは、時刻欄もボタンもまだ現れない。',
  }),
  tree: define([], [create([root(['heading']), part('heading')])], {
    location: 'AI側 → アプリ　部品の親子関係', kind: 'createSurface.components の部品定義',
    display: `[
  {
    "id": "root", "component": "Column",
    "children": ["heading"]
  },
  {
    "id": "heading", "component": "Text",
    "text": "12月4日・2人の予約"
  }
]`,
    before: '表示領域はまだない', afterLabel: 'Columnの中にTextを表示', takeaway: 'childrenに部品IDを並べる。画面の親子関係はIDでつながる。',
  }),
  picker: define([], [create([root(['heading', 'time']), part('heading'), { ...part('time'), value: ['19:00'] }])], {
    location: 'AI側 → アプリ　時刻の選択欄', kind: 'createSurface.components の時刻欄',
    display: `{
  "id": "time",
  "component": "ChoicePicker",
  "variant": "mutuallyExclusive",
  "options": [
    {"label":"19:00","value":"19:00"},
    {"label":"19:30","value":"19:30"},
    {"label":"20:00","value":"20:00"}
  ],
  "value": ["19:00"]
}`,
    before: '時刻欄はまだない', afterLabel: '三つの候補から一つを選ぶ', takeaway: 'optionsが候補、valueが選択中の値。単一選択でも値は配列。',
  }),
  initial: {
    base: [], after: ready, location: 'AI側 → アプリ　構造と値を結ぶ', kind: '時刻欄の定義とdataModelの対応',
    display: `// ChoicePickerの値の参照先
"value": {
  "@path": "/booking/time"
}

// createSurface.dataModel
"booking": {
  "date": "2026-12-04",
  "partySize": 2,
  "time": ["19:00"]
}`,
    before: '構造と値がまだ届いていない', afterLabel: '参照先の19:00を選択して表示', takeaway: 'id: timeは部品の名前。/booking/timeは値の場所。別の役割を持つ。',
  },
  value: define(ready, [data('/booking/time', ['19:30'])], {
    location: 'AI側 → アプリ　値だけを更新', kind: 'updateDataModelの標準メッセージ',
    before: '選択中は19:00', afterLabel: '同じ時刻欄が19:30に変わる', takeaway: '部品を送り直さず、参照先の配列値だけを更新する。',
  }),
  text: define(ready, [update([{ ...part('heading'), text: '19時30分なら予約できます' }])], {
    location: 'AI側 → アプリ　表示文を更新', kind: 'updateComponents.components の部品定義',
    display: `{
  "id": "heading",
  "component": "Text",
  "text": "19時30分なら予約できます"
}`,
    before: '見出しは予約の日付と人数', afterLabel: '同じTextの表示文だけが変わる', takeaway: '更新したいIDの部品定義を送る。他の部品や入力値はそのまま。',
  }),
  options: define(selected, [update([{ ...part('time'), options: [{ label: '19:30', value: '19:30' }, { label: '20:00', value: '20:00' }] }])], {
    location: 'AI側 → アプリ　空席候補を更新', kind: 'updateComponents.components の時刻欄',
    display: `{
  "id": "time",
  "component": "ChoicePicker",
  "variant": "mutuallyExclusive",
  "options": [
    {"label":"19:30","value":"19:30"},
    {"label":"20:00","value":"20:00"}
  ],
  "value": {
    "@path": "/booking/time"
  }
}`,
    before: '19:00・19:30・20:00から選択', afterLabel: '19:00を候補から除外', takeaway: '今回は19:30が選択中なので残せる。選択値も消えるなら値の更新も必要。',
  }),
  orphan: define(ready, [update([notice])], {
    location: 'AI側 → アプリ　部品を追加', kind: 'updateComponents.components の新しい部品',
    display: JSON.stringify(notice, null, 2), before: '注意の文章はない', afterLabel: '部品を受信しても画面は変わらない',
    takeaway: '定義を追加するだけでは足りない。親のchildrenから参照される必要がある。',
  }),
  add: define(ready, [update([notice, root(['heading', 'notice', 'time', 'confirm'])])], {
    location: 'AI側 → アプリ　親から部品を参照', kind: 'updateComponents.components の追加と親更新',
    display: `[
  { "id": "notice", "component": "Text",
    "text": "到着が遅れる場合はお知らせください" },
  {
    "id": "root",
    "component": "Column",
    "children": [
      "heading", "notice", "time", "confirm"
    ]
  }
]`,
    before: '日付 → 時刻 → 確認ボタン', afterLabel: '日付の下に新しい文章が加わる', takeaway: '新しい部品と親のchildrenを一緒に更新すれば、表示構造に入る。',
  }),
  reorder: define(ready, [update([root(['time', 'heading', 'confirm'])])], {
    location: 'AI側 → アプリ　並びを更新', kind: 'updateComponentsの標準メッセージ',
    display: `{
  "version": "1.0",
  "updateComponents": {
    "surfaceId": "booking",
    "components": [{
      "id": "root", "component": "Column",
      "children": ["time", "heading", "confirm"]
    }]
  }
}`,
    before: '日付 → 時刻 → 確認ボタン', afterLabel: '時刻 → 日付 → 確認ボタン', takeaway: '同じ部品のまま順番だけ変わる。CSSや部品の実装は生成していない。',
  }),
  button: {
    base: ready, after: ready, location: 'アプリ → AI側　返す操作を定義', kind: 'Button.action の定義',
    display: `"action": {
  "event": {
    "name": "confirm_booking",
    "context": {
      "date": {"@path":"/booking/date"},
      "partySize": {"@path":"/booking/partySize"},
      "time": {"@path":"/booking/time"}
    }
  }
}`,
    before: 'ボタンの見た目は変わらない', afterLabel: '確認ボタンが返す情報を定義', takeaway: '押す前はデータの参照先を書く。押した時点で値に置き換えて返す。',
  },
  action: {
    base: selected, after: selected, location: 'アプリ → AI側　操作時点の値', kind: 'AI側が受け取るactionメッセージ', interactive: true,
    display: '', before: '時刻を選んで確認ボタンを押す', afterLabel: '操作時点の値がAI側へ届く', takeaway: '入力だけならアプリ内で更新。確認した操作を日付・人数・時刻とともに返す。',
  },
  theme: {
    base: ready, after: ready, location: 'アプリの表示実装　見た目を担当', kind: '両方のアプリへ届く同じ部品定義',
    display: `{
  "id": "time",
  "component": "ChoicePicker",
  "variant": "mutuallyExclusive",
  "options": [
    {"label":"19:00","value":"19:00"},
    {"label":"19:30","value":"19:30"},
    {"label":"20:00","value":"20:00"}
  ],
  "value": {"@path":"/booking/time"}
}`,
    before: '標準の部品で表示', afterLabel: '別の見た目の部品へ対応させる', takeaway: 'データと部品の役割は同じでも、見た目はアプリ側の実装で変えられる。',
  },
  unknown: define(ready, [update([{ id: 'root', component: 'UnregisteredBookingCard' }])], {
    location: 'アプリのカタログ　使える部品を制限', kind: 'updateComponents.components の未登録部品',
    display: `{
  "id": "root",
  "component": "UnregisteredBookingCard"
}`,
    before: '登録済みの部品で予約を表示', afterLabel: '未登録の部品はそのまま描画できない', takeaway: '独自部品はアプリ側の実装と定義を追加する。AIが未知の部品を勝手に実装するわけではない。',
  }),
}

export function lessonState(key, stage) {
  const lesson = lessons[key]
  if (!lesson) throw new Error('Unknown lesson: ' + key)
  return applyMessages(stage >= 1 ? [...lesson.base, ...(lesson.after || lesson.messages || [])] : lesson.base)
}
