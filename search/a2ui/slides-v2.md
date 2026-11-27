---
theme: default
title: Generative UIからA2UIへ
info: A2UI
fonts:
  provider: none
favicon: data:,
colorSchema: light
aspectRatio: 16/9
canvasWidth: 1000
transition: fade
defaults:
  layout: story
scene: title
clicks: 0
seconds: 30
message: 予約画面のコードと操作の往復を読み解く
caption: 全体像から部品とデータへ　コードを変えて画面の変化を見る
source: https://developers.googleblog.com/introducing-a2ui-an-open-project-for-agent-driven-interfaces/
---

<!--
時間制約を設けず理解を優先する。Generative UIは、対話や状況に合わせて利用中の操作画面を構成する考え方。A2UIはその実現方法の一つ。予約の例を一貫して使い、全体像、コード、表示、入力、業務実行を順に追う。この資料の画面は限定したメッセージを適用する教材用実装であり、A2UI SDKやAI/予約APIを実行した検証ではない。コード例は保存済みv1.0仕様と公式READMEを根拠とする。注意書きはノートに置く。
-->

---
title: 予約を頼むと何が返るか
scene: example
clicks: 1
seconds: 60
message: AIの返答を読んだ場所で時刻を選べる
caption: A2UIは選択欄やボタンの記述をAI側からアプリへ渡す共通形式
source: https://developers.googleblog.com/introducing-a2ui-an-open-project-for-agent-driven-interfaces/
---

<!--
利用者は「12月4日の夜に2人で予約したい」と依頼した。AI側は空席を調べ、19:00、19:30、20:00が候補となる。クリックで予約画面を出し、19:30を選べることを示す。日付と人数は依頼から引き継ぐ。完成した予約画面の画像を送るのではなく、選択欄やボタンの記述を送ってアプリ側で表示する。次は登場人物の全体像へ。
-->

---
title: 予約が進む全体像
scene: overview
clicks: 2
seconds: 100
message: AI側が空席と画面を用意しアプリが表示と入力を担当する
caption: A2UIは画面の記述と操作の返送　空席APIと予約APIは別の仕事
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/README.md#L82
---

<!--
利用者、予約アプリ、予約AI、空席APIを左から説明する。予約AIはモデル単体でなくSDKとツール呼出処理を含むサーバー側プログラム。依頼が届き、空席が分かる。1クリックで時刻欄/候補/確認ボタンの記述がA2UIで戻る。2クリックで19:30を確認した操作がAI側へ返る。自然言語の依頼や空席APIの仕様自体をA2UIと呼ばない。以降、コードページの現在地表示でこの往復のどこを見ているかを戻せるようにする。
-->

---
title: この説明の道順
scene: roadmap
step: 0
clicks: 0
seconds: 90
message: 画面を作り更新し操作を受け取ってから業務を実行する
caption: 番号は理解のための4段階　通信回数や必須のAPI順序を表すものではない
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/README.md#L82
---

<!--
まず説明の道順を頭に入れる。事前の準備としてアプリが使える部品と表示実装を用意する。その後を1画面を作る、2更新する、3操作を返す、4業務を実行するに分ける。実装プロトコルが必ず4通信になるという意味ではない。これ以降、同じ番号をタイトルと現在地に置く。1と2はAI側からアプリへの記述、3は逆方向の操作、4はA2UIだけでは完結しない業務の実行。この図を詳細ページの親として使い、各段階へ入る前に一言戻す。
-->

---
title: 文章で聞く代わりに選んでもらう
scene: conversation
clicks: 1
seconds: 70
message: 空いている時刻を並べれば入力し直さずに選べる
caption: 固定フォームでも作れる　A2UIは状況に合わせた構成をデータで伝える方法
source: https://developers.googleblog.com/introducing-a2ui-an-open-project-for-agent-driven-interfaces/
step: 0
---

<!--
同じ候補を文章で聞き返す往復と、選択欄で選ぶ往復を比べる。固定フォームでも同じ画面は作れる。A2UIだけの特殊な部品ではない。AI側で分かった条件から、今回必要な項目や候補を別プロセスのアプリへ共通形式で伝える点を説明する。HTML/JavaScriptを隔離して表示する別方式もあるが、ここでは許可された部品の記述として受け取る。速度改善の実測ではない。
-->

---
title: AIが組み合わせる前に用意するもの
scene: composition
clicks: 0
seconds: 90
message: 部品の実装はアプリ側にありAI側はその使い方を指定する
caption: カタログは部品と関数の定義　完成したデザインシステム全体は必須ではない
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/README.md#L95
step: 0
---

<!--
先の質疑を本編の前提として説明する。ChoicePicker、Button、Columnなど、部品の定義と表示実装がアプリ側にある。AIは部品の種類、並び、表示文、選択肢、値の参照先、操作で返す情報を組み合わせる。毎回コンポーネント実装やCSSを自由に生成して実行するわけではない。デザインシステムがあれば活用できるが、カタログと同義でも必須でもない。新しい独自部品は実装とカタログ定義の対応が必要。
-->

---
title: 1 モデルの出力から画面まで
scene: pipeline
clicks: 2
seconds: 100
message: SDKが画面案を変換しアプリのCoreとAdapterが描画する
caption: 生成用の表現と標準メッセージとアプリの部品を分けて考える
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/README.md#L87
step: 1
---

<!--
モデルは日付/人数/空席/使える部品を基に画面案を作る。Expressなど生成向けの形式と、ネットワークで渡す標準A2UIメッセージは別。SDKが解析/検証/変換する。Coreは構造と値を管理し、Adapterが登録部品へ対応させる。以降は標準メッセージを中心に読む。モデル出力が必ずこのJSONの形になるとは言わない。部品と初期値をcreateSurfaceでまとめて送ることもでき、必ず3回通信するわけではない。
-->

---
title: 1 画面を作る
scene: sequence
sequence: build
step: 1
clicks: 4
seconds: 150
message: 領域から見出しと時刻欄と確認ボタンを順に組み立てる
caption: 部品の定義を受け取りColumnのchildrenでつなぐ　表示位置を保って段階を追う
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L174
---

<!--
道順1の前半。右に表示する場所を固定し、クリック1でcreateSurfaceによる空領域、2でColumnとheading、3で時刻欄と三候補、4で確認ボタンを出す。左はその段階で追加するメッセージまたはcomponents配列だけを表示し、注目行と右の対象部品を枠で対応づける。初期構築を説明のため数段階に分けており、実際はcreateSurfaceに部品と初期値をまとめられる。時刻欄はここでは直接配列値を持つ。ボタンは操作名だけを導入し、contextの完全な定義は3で扱う。部品はその都度別の完成図へ置き換えず、同じアプリ内に加わる。戻ると直前の段階へ戻り部品も元通りにする。完全なコードはAppendixへ。SDK実行でなく教材の限定モデルであることはノートのみ。
-->

---
title: 1 画面とデータをつなぐ
scene: sequence
sequence: binding
step: 1
clicks: 2
seconds: 120
message: 選択欄の値をデータへつなぎ選ぶとその場所が更新される
caption: idは部品を識別する名前　@pathは値の場所　部品とデータは別の役割
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L986
---

<!--
道順1の後半。前ページと同じ予約画面の19:00から始める。最初はChoicePicker.valueへ直接書いた配列。クリック1で@path /booking/timeを参照する定義へ変え、初期値19:00がデータ側にあることを下の値表示と対応づける。見た目は同じなので、変更したのは値の管理方法だと話す。クリック2は利用者が19:30を選ぶ場合。AIからのメッセージではなくアプリ内の入力による変化で、現在地ラベルもその旨に変わる。保存先と選択の両方が19:30になる。通常の双方向更新はローカルで、確認前にはAI側へのactionを作らない。次は道順2として外からの更新を見る。
-->

---
title: 2 値と候補を更新する
scene: sequence
sequence: updates
step: 2
clicks: 3
seconds: 140
message: 選択値を変え次に候補を絞っても同じ画面を保てる
caption: updateDataModelは値　updateComponentsは部品　前の変更を保ったまま次へ進む
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L221
---

<!--
道順2の前半。最初は19:00の予約画面。クリック1でupdateDataModelを送り19:30へ。クリック2ではtime部品の完全定義をupdateComponentsで更新し、候補19:00だけを外す。すでに選んだ19:30は保持する。クリック3でheadingのTextだけを19時30分なら予約できますへ変える。候補と選択値はそのまま。同じ画面が変わるため、何が残るかも見える。入力値が消える候補更新の場合は値更新も必要。左の標準メッセージと部品抜粋の見出しを区別し、色だけでなく注目行の左罫線と対象部品の枠も使う。逆方向で値、候補、表示文が前の状態へ復元される。完全JSONはAppendixに残す。
-->

---
title: 2 項目と並びを変更する
scene: sequence
sequence: structure
step: 2
clicks: 3
seconds: 140
message: 親のchildrenにつなぐと表示され順番を変えると移動する
caption: 部品を追加するだけでは見えない　親からの参照と表示順序を一つの画面で追う
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L221
---

<!--
道順2の後半。クリック1でnoticeという新しいTextを受信しても右画面は変わらない。部品は存在するが親のchildrenにない。クリック2でroot.childrenにnoticeを加えると文章が見出しの下へ入る。新しい要素が左から入り、既存の時刻欄とボタンが下へ移る。クリック3でtimeを先頭へ変えると時刻欄が上へ移動する。前段階で追加したnoticeは消さない。並べ替えを説明するのに別の初期画面へリセットしない点が重要。逆戻りでは元の並び、非表示、初期構成へ戻る。Carbon Motionで移動を説明し、reduced-motionでは結果だけを即表示する。部品のCSSや実装をAIが生成したのではない。3ではこの画面の操作を返す。
-->

---
title: 3 確認ボタンが返す内容
scene: code
lesson: button
clicks: 1
seconds: 90
message: actionに操作名と返す値の参照先を書く
caption: ここはボタンの定義　@pathが実際の値へ解決されるのは操作時
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L862
step: 3
---

<!--
Button.actionだけを拡大。Button自体はid confirm、child confirm_labelを持つ。event.nameはconfirm_booking、contextにdate/partySize/timeの参照を定義。クリックしても見た目は同じだが、確認時に何を送るかという振る舞いが定義される。送信メッセージにこの@pathをそのまま残すのではない。次で実際に選んで送る。
-->

---
title: 3 選んだ値を操作とともに返す
scene: code
lesson: action
clicks: 0
seconds: 120
message: 19:30を選んで押すとcontext.timeは配列の19:30になる
caption: 送信後に入力を変えても送信済みの値は変わらない　もう一度押せば更新される
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L1438
step: 3
---

<!--
右の時刻欄は操作可能。19:30を選び確認すると左に実際の値を持つactionが出る。version、name、surfaceId、sourceComponentId、timestamp、contextを順に読む。タイムスタンプは教材用固定値。入力を20:00へ変えても既送信のcontext.timeは19:30のまま。再確認で20:00になる。入力は@path先のローカル状態を更新し、確認だけがactionを作る。外部通信はしていない。実装はスライド用の限定メッセージ処理で、SDKの動作検証とは区別する。
-->

---
title: 4 確認の操作から予約の実行へ
scene: execution
clicks: 2
seconds: 100
message: 19:30が届いても権限と空席を確かめてから予約する
caption: 予約内容の確認と最終確定を分ける　予約APIと重複対策は業務側の実装
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/typescript/renderers/react/README.md#L392
step: 4
---

<!--
confirm_bookingは予約内容の確認。業務側は本人権限、現在の空席、重複実行対策を確認し、必要な確認画面/最終確定を経て予約APIを呼ぶ。結果が成功ならR1042、満席なら別候補。例の番号は説明用。A2UIメッセージを受け取っただけで予約が確定するわけではない。部品が許可されること、利用者が操作を許されること、予約が成功することは別。
-->

---
title: 条件に応じて聞く項目を変える
scene: trial
clicks: 1
seconds: 90
message: 決まっている条件を引き継ぎ足りない項目だけ聞く
caption: 同じ仕事で固定フォームと比較する　完了時間とやり直しと表示待ちを確かめる
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/README.md#L39
step: 0
---

<!--
12月4日2人が既知なら時刻だけ聞く。食事を予約したいだけなら日付/人数から聞く。日付人数が未定の時点で確定した空席を表示しない。今まで見た部品/データ/構造の組み合わせがこの違いを作る。固定フォームとの比較で効果を確かめる。項目や順序が固定なら導入しない判断もある。本番効果の実証ではない。
-->

---
title: コードの詳細を全体像へ戻す
scene: summary
clicks: 0
seconds: 60
message: 部品と値をデータで渡し操作を受け取り業務へつなぐ
caption: 表示領域 → 部品と参照 → 値の更新 → 操作の返送 → 権限を確認して予約APIへ
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/README.md#L64
step: 0
---

<!--
最初の全体図に戻す。createSurfaceで領域、ColumnとIDで構造、ChoicePickerと@pathで入力、updateDataModelで値、updateComponentsで文字や候補や並び、actionで操作時点の値を返す。空席APIと予約APIはその外側。自分のアプリへ入れるなら、使える部品、入力値の保存、操作の返送、業務の認可と実行をそれぞれ設計する。ここまでで全体からコードを経て全体へ戻る。
-->

---
title: Appendix 部品の準備と画面の生成
scene: composition
appendix: true
clicks: 0
seconds: 0
message: 部品の実装はアプリ側で用意しAI側は使い方を指定する
caption: デザインシステムは活用できるが必須ではない　カタログは使える部品と関数の定義
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/README.md#L95
---

<!--
質疑への回答。用意した部品を会話に合わせて組み替えるという理解は大筋正しい。ただし部品の選択だけでなく、並び、値、選択肢、バインド、操作も記述する。デザインシステム全体は必須ではなく、使える部品/関数の定義と描画実装が必要。独自部品はschemaと表示実装を追加する。以前は本編9枚600秒だったが、現在はユーザー指示により時間制約を撤廃してコードの理解を優先している。
-->

---
title: Appendix アプリに受信と描画の処理を置く
scene: code
lesson: react
clicks: 1
seconds: 0
message: 受信したメッセージをProcessorへ渡してSurfaceを表示する
caption: ここはアプリのReactコード　次から見るのはアプリへ送るA2UIのデータ
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/typescript/renderers/react/README.md#L52
appendix: true
---

<!--
公式React READMEのMessageProcessor([basicCatalog])、processMessages、A2uiSurfaceの実APIを示す主要部分。完全なアプリではない。import、メッセージ受信、surfaceの取得、作成/削除の購読と解除、Reactの状態管理は公式の完全例を参照する。通信ハンドラで受け取ったmessagesをprocessorへ渡す役割と、取得したsurfaceを表示する役割を分けて話す。クリック後に実装先が表示する予約画面を見る。右は同じ標準メッセージを教材実装で描画したもので、React SDKの実行検証ではない。
-->

---
title: Appendix まず表示領域を作る
scene: code
lesson: create
clicks: 1
seconds: 0
message: createSurfaceで領域を作っても部品がなければまだ空
caption: surfaceIdは表示領域の識別子　bookingという領域へ部品と値を送る
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L174
appendix: true
---

<!--
新しい独立領域をbookingというIDで作る。クリックで空の領域ができる。右の空状態の説明はA2UI部品ではなく教材の案内。catalogIdは公式basicカタログの完全な識別子を示す。長い値は画面内で折り返す。ダウンロードURLではなく識別子である。root部品がないので予約の文章や入力欄はまだない。新規領域は必要だが既存領域への更新という使い方もある。
-->

---
title: Appendix 部品のIDで親子関係をつなぐ
scene: code
lesson: tree
clicks: 1
seconds: 0
message: ColumnのchildrenにTextのIDを書くとその中に表示される
caption: root → headingという参照が画面の親子関係になる
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L221
appendix: true
---

<!--
表示するのはcreateSurface.componentsに入る部品定義。完全な通信封筒は前ページを参照。rootはSurfaceにマウントされる既定の部品ID。Columnのchildrenにheadingを含め、headingをTextとして定義する。クリックで文章が現れる。部品の配列の列挙順ではなく、childrenの参照が親子と順序を決める。後で並び替えるときも同じ約束を使う。
-->

---
title: Appendix 選択欄の候補と選択中の値を書く
scene: code
lesson: picker
clicks: 1
seconds: 0
message: optionsが候補を決めvalueが選択中の時刻を決める
caption: ChoicePickerの単一選択でも値は配列　19:00を初期選択にする
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/test/cases/contact_form_example.jsonl
appendix: true
---

<!--
部品定義だけを読む。時刻のID、ChoicePicker、mutuallyExclusive、三候補、値の順に説明。候補のlabelは表示、valueは保持する値。ここでは違いを増やさないためどちらも同じ文字列。前のColumnはheadingに加えてtimeをchildrenから参照する。クリックで19:00が選択された時刻欄。最初は直接valueに配列を書き、次のページでデータ参照へ変える。
-->

---
title: Appendix 部品の構造と入力値を分ける
scene: code
lesson: initial
clicks: 1
seconds: 0
message: 時刻欄は固定の値ではなくbooking.timeを参照できる
caption: 部品のidとデータの@pathは別　同じ値を複数の表示から参照できる
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L986
appendix: true
---

<!--
上はChoicePicker.valueの抜粋、下はcreateSurface.dataModelの抜粋。単独で送るJSONメッセージではなく、その対応を示す。/booking/timeを参照し、初期モデルには日付、人数、time配列がある。クリックで初期値19:00を選ぶ完成画面を見る。同じ@pathを別のText等から参照すれば入力に追随できる。ここからのupdate例はこの初期画面が表示済みであることを前提とする。
-->

---
title: Appendix 値だけを送ると選択が変わる
scene: code
lesson: value
clicks: 1
seconds: 0
message: updateDataModelで19:00から19:30へ切り替わる
caption: 変更するのは/booking/timeの値だけ　時刻欄の定義は送り直さない
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L258
appendix: true
---

<!--
表示前は19:00。完全なupdateDataModelメッセージを読む。対象surfaceはbooking、変更するデータは/booking/time、値は配列の19:30。クリックで同じ選択欄の表示値が変わる。部品の種類、並び、日付文、ボタンは同じ。逆に戻せば19:00に戻る。値と構造を分ける意味を実物で確認する。
-->

---
title: Appendix 同じ部品IDの表示文を変える
scene: code
lesson: text
clicks: 1
seconds: 0
message: headingのTextを更新すると見出しだけが変わる
caption: updateComponentsに対象部品の定義を送る　他の部品や値は変わらない
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L221
appendix: true
---

<!--
これはupdateComponents.components配列へ入れる部品定義。idは既存のheading。componentとtextを含めてその部品の定義を更新する。クリックで文章だけを変える。プロパティの断片がすべて自動マージされるという説明はしない。日付や人数のデータを変えたわけでもない。表示文と業務データの整合は生成側/アプリ側でも確認する必要がある。
-->

---
title: Appendix 空席が変わったら候補を更新する
scene: code
lesson: options
clicks: 1
seconds: 0
message: optionsから19:00を外すと選べる候補が二つになる
caption: 選択中の19:30は候補に残る　消す場合は選択値の更新も考える
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L221
appendix: true
---

<!--
この例の更新前は19:30を選択済み。空席結果の変化で19:00を候補から外したい。time部品の完全な定義を更新し、optionsを19:30/20:00にする。@pathは同じ。クリック後、候補リストから19:00が消え、選択値は19:30のまま。消したい候補が現在の選択値であればupdateDataModelなども使って有効な状態に揃える必要がある。更新の適用順や検証を別途設計する。
-->

---
title: Appendix 部品を追加しただけでは表示されない
scene: code
lesson: orphan
clicks: 1
seconds: 0
message: 新しいTextが届いても親から参照されなければ画面に出ない
caption: 部品の存在と表示構造への参加は別　次のページでchildrenを更新する
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L221
appendix: true
---

<!--
noticeという新しいTextをupdateComponentsで追加する。クリックしても画面は同じ。モデル内部に部品はあるがroot.childrenにnoticeが入っていないためツリーに到達できない。これはコードと画面を結びつけるための意図した例。次に親から参照して表示させる。
-->

---
title: Appendix 親のchildrenに加えると表示される
scene: code
lesson: add
clicks: 1
seconds: 0
message: noticeをColumnに加えると日付の下に文章が入る
caption: 新しい部品と親の参照を更新する　他の入力部品は作り直さない
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L221
appendix: true
---

<!--
今度はnoticeの定義とrootの定義を一緒にupdateComponents.componentsへ送る。childrenはheading、notice、time、confirm。クリック後に文章が日付の下へ入ることを見る。通信メッセージの外側はversion/updateComponents/surfaceId/componentsという前提をノートで保持し、画面は部品一覧に集中する。値の配列は変わらない。逆戻りでは初期状態から再計算するため追加部品も消える。
-->

---
title: Appendix childrenの順番で画面の並びが変わる
scene: code
lesson: reorder
clicks: 1
seconds: 0
message: 同じ部品でもtimeを先に置けば時刻欄が上に来る
caption: 変えるのは親Columnのchildren　部品の実装やCSSは生成していない
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L221
appendix: true
---

<!--
完全なupdateComponentsメッセージ。rootだけを更新する。childrenをtime、heading、confirmにして、同じ部品のまま表示順が変わる。部品一覧の並び順を変えるのではないことを再確認する。これが用意した部品の組み替えの具体例。ボタンが先に来るなど利用しにくい並びも作れるため、データ形式が正しいことと良いUXは別。
-->

---
title: Appendix 確認ボタンが返す内容を定義する
scene: code
lesson: button
clicks: 1
seconds: 0
message: actionに操作名と返す値の参照先を書く
caption: ここはボタンの定義　@pathが実際の値へ解決されるのは操作時
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L862
appendix: true
---

<!--
Button.actionだけを拡大。Button自体はid confirm、child confirm_labelを持つ。event.nameはconfirm_booking、contextにdate/partySize/timeの参照を定義。クリックしても見た目は同じだが、確認時に何を送るかという振る舞いが定義される。送信メッセージにこの@pathをそのまま残すのではない。次で実際に選んで送る。
-->

---
title: Appendix 選んで確認すると実際の値が返る
scene: code
lesson: action
clicks: 0
seconds: 0
message: 19:30を選んで押すとcontext.timeは配列の19:30になる
caption: 送信後に入力を変えても送信済みの値は変わらない　もう一度押せば更新される
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L1438
appendix: true
---

<!--
右の時刻欄は操作可能。19:30を選び確認すると左に実際の値を持つactionが出る。version、name、surfaceId、sourceComponentId、timestamp、contextを順に読む。タイムスタンプは教材用固定値。入力を20:00へ変えても既送信のcontext.timeは19:30のまま。再確認で20:00になる。入力は@path先のローカル状態を更新し、確認だけがactionを作る。外部通信はしていない。実装はスライド用の限定メッセージ処理で、SDKの動作検証とは区別する。
-->

---
title: Appendix 同じ定義でも見た目はアプリが決める
scene: code
lesson: theme
clicks: 1
seconds: 0
message: ChoicePickerという役割を保ち別の見た目の部品にも対応できる
caption: A2UIのデータはCSS一式ではない　見た目の統合はアプリ側が担う
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/README.md#L95
appendix: true
---

<!--
両段階で部品と値は同一。クリックでアプリ側の部品の見た目だけを変更する。A2UIが好きなCSSを送る例ではない。異なるアプリ/Adapterが同じ意味の部品を自分の実装へ対応させる説明。デザインシステムの部品もここで利用できる。実際のOS間描画の比較検証ではなくこの資料内の見た目の対比。
-->

---
title: Appendix 未登録の部品は名前を書くだけでは増えない
scene: code
lesson: unknown
clicks: 1
seconds: 0
message: 新しい部品にはアプリ側の定義と表示実装が必要
caption: カタログにない部品をAIが要求しても　実装コードが自動で生えるわけではない
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/typescript/renderers/react/README.md#L129
appendix: true
---

<!--
未登録のUnregisteredBookingCardを要求する例。クリック後の未登録表示は教材側の案内で、特定SDKの正確なエラー文やフォールバック挙動を約束するものではない。実際はカタログ照合/検証で拒否し得る。独自部品はアプリ側のschema定義、表示実装、登録が必要。安全性全体や業務権限がこれだけで保証されるわけではない。
-->

---
title: Appendix 入力と通信のタイミング
scene: binding
clicks: 1
seconds: 0
message: 選択はアプリ内で即時更新し確認した操作だけを返せる
caption: 通常の双方向バインディングはローカル　外部関数の検証や全状態添付は別設定
source: https://github.com/a2ui-project/a2ui/blob/a23b19c4f2102695c506adb7d1ded1f5f81a7688/specification/v1_0/docs/a2ui_protocol.md#L986
appendix: true
---

<!--
既存の三列図で、時刻欄の定義、ローカル値、AI側の受信をまとめる。idと@pathの区別、選択時のローカル反映、確認時のスナップショットをもう一度確かめる。外部関数を使う検証では通信し得る。sendDataModel trueは操作時メタデータに状態全体を添える設定で、キー入力ごとの自動送信とは別。フォームをクリックしてもSlidevの段階を勝手に進めない。
-->

