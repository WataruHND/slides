# Slides

## Slidev紹介資料

- [Slidev解説資料](https://wataruhnd.github.io/slides/slidev/) — 作者: wataru honda
- 技術紹介・PowerPointとMarpとの使い分け・技術Appendixを含む資料。
- `static/slidev/` にノートを除外したビルドを保存し、既存資料と合わせてPagesへ配信。

## 調査資料

- [Generative UIからA2UIへ](https://wataruhnd.github.io/slides/search/a2ui/) — ソース: `search/a2ui/`

## ローカルで編集

Node.js 22を使用します。

```sh
IBM_TELEMETRY_DISABLED=true npm --prefix search/a2ui ci --no-audit --no-fund
npm --prefix search/a2ui run dev
```

起動後は http://localhost:3031/ を開きます。`search/a2ui/slides-v2.md`、`components/`、`story.scss` などを編集してください。

```sh
npm --prefix search/a2ui test
npm --prefix search/a2ui run lint:text
npm --prefix search/a2ui run build
```

## 公開

`main` へのpushでGitHub Actionsがテスト・ビルドしてGitHub Pagesへ公開します。PagesのSourceは **GitHub Actions** を使用します。

本番用のビルドコマンド（`search/a2ui/` 内で実行）:

```sh
npm run build -- --base /slides/search/a2ui/ --router-mode hash --out ../../_site/search/a2ui
```

ページへの直接リンクは `https://wataruhnd.github.io/slides/search/a2ui/#/6` のように指定します。ハッシュ形式なのでGitHub Pagesの404を避けて直接開けます。

スライドと発表者ノートは公開情報です。表示例は説明用で、A2UI SDK・AI API・予約APIの実行や実際の予約は行いません。
