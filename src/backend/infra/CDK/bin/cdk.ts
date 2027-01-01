#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { StaticSiteStack } from '../lib/StaticSiteStack';
import { BackendStack } from '../lib/BackendStack';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

// ルートディレクトリの.envファイルを読み込む
// bin/cdk.js は /backend/infra/CDK/bin にあるため、../../../../.env がプロジェクトルートの .env
const envPath = path.resolve(__dirname, '../../../../.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

const app = new cdk.App();

// スタック名を環境変数から取得（デフォルトは'StaticSiteStack'）
// 別サービスで同じスタック名を使わないように、SERVICE_NAME環境変数を設定してください
// 例: SERVICE_NAME=ggj-sap-2026-team1 の場合、スタック名は 'ggj-sap-2026-team1-StaticSiteStack' になります
const serviceName = process.env.SERVICE_NAME || '';
const stackName = serviceName 
  ? `${serviceName}-StaticSiteStack` 
  : 'StaticSiteStack';

new StaticSiteStack(app, stackName, {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});

// バックエンドスタック
const backendStackName = serviceName
  ? `${serviceName}-BackendStack`
  : 'BackendStack';

const stage = process.env.STAGE || 'dev';

new BackendStack(app, backendStackName, {
  stage: stage,
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'ap-northeast-1',
  },
});
