# SF6DNA v2 Backend Architecture

更新日: 2026-08-26
対象ブランチ: `sf6dna-v2`

## 1. 現在確認できた構造

このリポジトリには2系統のBackendコードが存在する。

### A. Repository Root

```text
package.json
src/
  cache.js
  server.js
  youtube.js
```

`package.json` の起動コマンドは `node src/server.js`。

提供機能:

- `GET /health`
- `GET /api/videos/search`
- YouTube検索
- SQLiteキャッシュ
- CORS
- rate limit

### B. Nested Copy

```text
SF6DNA-Backend/
  package.json
  src/
    cache.js
    youtube.js
    openai.js
    replayPrompt.js
    server.js
```

Root版に加え、以下の試作が存在する。

- `GET /api/videos/info`
- `POST /api/replay/analyze`
- OpenAI Structured Outputs
- Replay Prompt
- AI向け追加rate limit

## 2. Canonical方針

v2ではrepository rootをCanonical Backendとする。

理由:

1. repository rootの`package.json`が標準の`npm start`起点になっている。
2. 現行フロントはRender上の単一Backend URLを利用している。
3. nested構造は2026-08-03の`Add files via upload`コミットでまとめて追加されており、通常のデプロイ起点ではない可能性が高い。
4. 二重構造を維持すると、どちらを編集・デプロイすべきか判断不能になる。

ただしRender側のRoot Directory/Start CommandはGitHubだけでは確定できないため、nested版は外部設定確認と移植完了までは削除しない。

## 3. 移行順序

1. Root版YouTube APIを基準として維持
2. nested版`youtube.js`の追加機能を差分確認
3. `GET /api/videos/info`をrootへ移植
4. `openai.js` / `replayPrompt.js`をrootへ移植
5. `POST /api/replay/analyze`をrootへ移植する場合は現行仕様を再評価
6. テスト追加
7. Render stagingで確認
8. 本番Backend確認
9. nested版をarchive/delete候補にする

Phase2時点ではコード移植・削除は行わない。

## 4. v2 Backendの役割

将来的なBackendの責務:

- YouTube等の外部API
- server-side secretを必要とする処理
- AI Coach
- Replay Coach研究
- AI用データ取得/RAG orchestration
- rate limit
- request validation
- AIログ/コスト管理（個人情報を必要以上に保存しない）

通常の公開データCRUD・Webページ表示・認証はNext.js/Supabase側を基本とする。

## 5. DBとの関係

現行SQLiteは動画検索キャッシュ用途のみ。

SF6DNA本体データをSQLiteへ格納する方針にはしない。

v2正式DBはPostgreSQLとし、Backendから必要な場合はserver-side credentialでアクセスする。

## 6. AI Coach原則

AIへ質問を直接丸投げしない。

```text
Question
 -> intent/entity extraction
 -> PostgreSQLからCharacter/Move/Counter/Training/Source取得
 -> structured context
 -> model
 -> answer
```

要求:

- version/patchを参照可能にする
- sourceを参照可能にする
- DBに存在しない技名等を確定情報として作らない
- AI出力はschema validationする
- model名は環境変数化
- API keyはserver-only

## 7. 既存Replay試作の評価

既存`openai.js`はStructured Outputs + 手動shape validationを採用しており、守りの実装として再利用価値がある。

一方、現行`POST /api/replay/analyze`は主に以下をAIへ入力する。

- YouTube動画タイトル
- YouTube動画説明
- 自キャラ
- 相手キャラ
- 勝敗
- ユーザーメモ

動画映像そのものの試合内容を見ているわけではないため、「リプレイ映像解析」として本番提供しない。

このコードは将来のAIレスポンススキーマ、タイムアウト、リトライ、エラー処理の参考資産として保存する。

## 8. セキュリティ改善項目

Phase4以降で実装する。

- Production CORSのallowlist化
- `express.json` size limit
- request schema validation
- endpoint別rate limit
- security headers
- AIコスト上限
- structured logging
- secrets scan
- エラー本文に外部APIの生レスポンスを露出させない

## 9. Phase2完了条件

- [x] Backend二重化の原因/構造を確認
- [x] Canonical候補を決定
- [x] 既存YouTube機能の再利用方針を決定
- [x] 既存AI/Replay試作の扱いを決定
- [x] v2 Backendの責務を決定
- [x] 正式DBと動画キャッシュDBを分離する方針を決定
- [ ] Render外部設定の最終確認（削除前必須。Phase4までに確認）
