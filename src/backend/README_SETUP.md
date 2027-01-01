# セットアップ手順

このプロジェクトには複数の`package.json`があります。それぞれのディレクトリで依存関係をインストールしてください。

## 1. バックエンドの依存関係をインストール

```bash
cd backend
npm install
```

## 2. CDKの依存関係をインストール

```bash
cd backend/infra/CDK
npm install
```

## 3. 依存関係の確認

### バックエンド
- `backend/package-lock.json`が存在することを確認
- `backend/node_modules`が存在することを確認

### CDK
- `backend/infra/CDK/package-lock.json`が存在することを確認
- `backend/infra/CDK/node_modules`が存在することを確認

## 注意事項

- プロジェクトのルートディレクトリには`package.json`がありません
- `npm ci`を使用する場合は、対応する`package-lock.json`が存在するディレクトリで実行してください
- 初回インストールの場合は`npm install`を使用してください（`package-lock.json`が生成されます）

