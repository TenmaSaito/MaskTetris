# Horochi Winter 2026 Backend

バックエンドAPIサーバー（AWS API Gateway + Lambda + DynamoDB）

## 機能

- ランキング機能（取得・更新）

## アーキテクチャ

- **API Gateway**: REST APIエンドポイント
- **Lambda**: サーバーレス関数
- **DynamoDB**: NoSQLデータベース
- **アダプタパターン**: DB接続先を切り替え可能

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env`ファイルを作成（または環境変数を設定）：

```env
DB_ADAPTER=dynamodb  # または 'json' (開発用)
AWS_REGION=ap-northeast-1
```

### 3. ローカル開発（JSONアダプタ使用）

```bash
# 環境変数を設定
export DB_ADAPTER=json
export JSON_DATA_DIR=./data

# サーバーレスオフラインで起動
npm run offline
```

### 4. AWSへのデプロイ

```bash
# AWS認証情報を設定
aws configure

# デプロイ
npm run deploy

# 特定のステージでデプロイ
npm run deploy -- --stage prod
```

## APIエンドポイント

### ランキング

- `GET /ranking` - ランキング取得
  - クエリパラメータ: `date` (日付文字列 YYYY-MM-DD形式, オプション。指定しない場合は全期間), `limit` (取得件数, デフォルト: 10)
  - レスポンス: `{ "success": true, "data": { "date": "2024-01-01" (または null), "records": [...] } }`
  
- `PUT /ranking` - ランキング更新
  - リクエストボディ: `{ "name": "Player", "score": 100 }`
  - レスポンス: `{ "success": true, "data": { "date": "2024-01-01", "records": [...] } }`
  - 注: 日付は`timestamp`から自動的に抽出されます

## データベースアダプタ

### DynamoDBアダプタ（本番環境）

環境変数 `DB_ADAPTER=dynamodb` で使用

### JSONファイルアダプタ（開発環境）

環境変数 `DB_ADAPTER=json` で使用。`./data` ディレクトリにJSONファイルで保存されます。

## データモデル

### Ranking

ランキングレコード:

```json
{
  "name": "Player",
  "score": 100,
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

注: 日付は`timestamp`から抽出できます（`timestamp`の日付部分がYYYY-MM-DD形式の日付となります）

## 開発

### テスト

```bash
npm test
```

### ログ確認

```bash
# CloudWatch Logs
aws logs tail /aws/lambda/horochi-winter-2026-backend-dev-ranking --follow
```

## ライセンス

MIT

