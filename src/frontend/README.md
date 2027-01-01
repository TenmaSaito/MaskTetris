# フロントエンド - ランキング表示ページ

CloudFrontでホストされるランキング表示用のHTMLページです。

## セットアップ

### 1. API Gateway URLの設定

`config.js.example`をコピーして`config.js`を作成し、API GatewayのURLを設定してください：

```bash
cp config.js.example config.js
```

`config.js`を編集：

```javascript
// デプロイ後に出力されるAPI Gateway URLを設定
window.API_BASE_URL = 'https://xxxxxxxxxx.execute-api.ap-northeast-1.amazonaws.com/dev';
```

### 2. HTMLファイルにconfig.jsを読み込む

`index.html`の`<head>`セクションに以下を追加：

```html
<script src="config.js"></script>
```

または、`index.html`を直接編集してAPI Gateway URLを設定することもできます。

## デプロイ

### S3バケットへのアップロード

CDKでデプロイされたS3バケットにファイルをアップロードします：

```bash
# バケット名を取得（CDKの出力から）
aws cloudformation describe-stacks \
  --stack-name ggj-sap-2026-team1-StaticSiteStack \
  --query 'Stacks[0].Outputs[?OutputKey==`BucketName`].OutputValue' \
  --output text

# ファイルをアップロード
aws s3 sync . s3://<バケット名>/ --exclude "*.example" --exclude "README.md"
```

### CloudFrontキャッシュの無効化（オプション）

ファイルを更新した後、CloudFrontのキャッシュを無効化する場合：

```bash
# Distribution IDを取得
aws cloudformation describe-stacks \
  --stack-name ggj-sap-2026-team1-StaticSiteStack \
  --query 'Stacks[0].Outputs[?OutputKey==`DistributionDomainId`].OutputValue' \
  --output text

# キャッシュを無効化
aws cloudfront create-invalidation \
  --distribution-id <Distribution ID> \
  --paths "/*"
```

## 機能

- **ランキング表示**: DynamoDBに保存されたランキングデータを表示
- **日付フィルター**: 特定の日付のランキングを表示（空欄の場合は全期間）
- **表示件数選択**: 10件、20件、50件、100件から選択可能
- **レスポンシブデザイン**: モバイルデバイスでも見やすいデザイン
- **エラーハンドリング**: APIエラー時の適切なエラー表示

## APIエンドポイント

ランキングAPIは以下のエンドポイントを使用します：

- `GET /ranking?date={date}&limit={limit}`
  - `date`: 日付（YYYY-MM-DD形式、オプション。指定しない場合は全期間）
  - `limit`: 取得件数（デフォルト: 10）

## レスポンス形式

```json
{
  "success": true,
  "data": {
    "date": "2024-01-01",
    "records": [
      {
        "name": "Player1",
        "score": 100,
        "timestamp": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

注: レコードには`date`フィールドは含まれず、`timestamp`から日付を抽出できます

## ランキング更新API

ランキングを更新する場合は、以下のエンドポイントを使用します：

- `PUT /ranking`
  - リクエストボディ: `{ "name": "Player1", "score": 100 }`
  - 注: 日付は`timestamp`から自動的に抽出されます

