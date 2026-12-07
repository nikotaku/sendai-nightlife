# sendai-nightlife

仙台のナイトライフ情報サイト。

サイト全体のデザイン方針は「都会的で硬派な、編集者のいる夜の情報誌」。

## 使い方

```sh
npm install
npm run dev     # 開発サーバー（http://localhost:4321、下書きも表示）
npm run build   # 本番ビルド＋記事の決まり・リンク切れの確認
```

記事は `src/content/articles/` に Markdown で置く。書き方は [CLAUDE.md](CLAUDE.md) と [記事のひな形](docs/article-template.md)。

## ドキュメント

- [記事テンプレート実装指示書](docs/article-template-spec.md) — 記事タイトルのルール、記事の構成（要点3つ・H2見出し4〜5個・表・FAQ 3問・出典）、内部リンク、デザイン仕様、完了条件
- [記事のひな形](docs/article-template.md) — 新しい記事を書くときにコピーする
