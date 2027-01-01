#!/bin/bash

# ランキングページをS3バケットにデプロイするスクリプト

set -e

# 色の定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}ランキングページのデプロイを開始します...${NC}"

# スタック名を環境変数から取得（デフォルト: ggj-sap-2026-team1-StaticSiteStack）
STACK_NAME="${SERVICE_NAME:-ggj-sap-2026-team1}-StaticSiteStack"

echo -e "${YELLOW}スタック名: ${STACK_NAME}${NC}"

# バケット名を取得
echo -e "${YELLOW}バケット名を取得中...${NC}"
BUCKET_NAME=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" \
  --query 'Stacks[0].Outputs[?OutputKey==`BucketName`].OutputValue' \
  --output text 2>/dev/null)

if [ -z "$BUCKET_NAME" ]; then
  echo -e "${RED}エラー: スタック '${STACK_NAME}' が見つかりません${NC}"
  echo -e "${YELLOW}ヒント: SERVICE_NAME環境変数を設定するか、スタック名を確認してください${NC}"
  exit 1
fi

echo -e "${GREEN}バケット名: ${BUCKET_NAME}${NC}"

# 現在のディレクトリを確認
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# config.jsが存在しない場合の警告
if [ ! -f "config.js" ]; then
  echo -e "${YELLOW}警告: config.jsが見つかりません${NC}"
  echo -e "${YELLOW}config.js.exampleをコピーしてconfig.jsを作成し、API Gateway URLを設定してください${NC}"
  read -p "続行しますか？ (y/N): " -n 1 -r
  echo
  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
  fi
fi

# ファイルをS3にアップロード
echo -e "${YELLOW}ファイルをアップロード中...${NC}"
aws s3 sync . s3://"${BUCKET_NAME}"/ \
  --exclude "*.example" \
  --exclude "README.md" \
  --exclude "deploy.sh" \
  --exclude ".git/*" \
  --exclude ".gitignore" \
  --delete

if [ $? -eq 0 ]; then
  echo -e "${GREEN}✓ アップロードが完了しました${NC}"
else
  echo -e "${RED}✗ アップロードに失敗しました${NC}"
  exit 1
fi

# CloudFront Distribution IDを取得
echo -e "${YELLOW}CloudFront Distribution IDを取得中...${NC}"
DISTRIBUTION_ID=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" \
  --query 'Stacks[0].Outputs[?OutputKey==`DistributionDomainId`].OutputValue' \
  --output text 2>/dev/null)

if [ -n "$DISTRIBUTION_ID" ]; then
  echo -e "${GREEN}Distribution ID: ${DISTRIBUTION_ID}${NC}"
  echo -e "${YELLOW}CloudFrontキャッシュを無効化しますか？ (y/N): ${NC}"
  read -p "" -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}キャッシュを無効化中...${NC}"
    INVALIDATION_ID=$(aws cloudfront create-invalidation \
      --distribution-id "${DISTRIBUTION_ID}" \
      --paths "/*" \
      --query 'Invalidation.Id' \
      --output text)
    
    if [ $? -eq 0 ]; then
      echo -e "${GREEN}✓ キャッシュ無効化が開始されました (ID: ${INVALIDATION_ID})${NC}"
      echo -e "${YELLOW}無効化の完了には数分かかる場合があります${NC}"
    else
      echo -e "${RED}✗ キャッシュ無効化に失敗しました${NC}"
    fi
  fi
else
  echo -e "${YELLOW}警告: CloudFront Distribution IDを取得できませんでした${NC}"
fi

echo -e "${GREEN}デプロイが完了しました！${NC}"

