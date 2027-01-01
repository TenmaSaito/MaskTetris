import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as path from 'path';

export interface BackendStackProps extends cdk.StackProps {
  stage?: string;
}

export class BackendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: BackendStackProps) {
    super(scope, id, props);

    const stage = props?.stage || 'dev';

    // DynamoDBテーブルを作成
    const rankingsTable = new dynamodb.Table(this, 'RankingsTable', {
      tableName: `ggj-sap-2026-team1-rankings-${stage}`,
      partitionKey: { name: 'rankingKey', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Lambda関数用のIAMロールを作成
    const lambdaRole = new iam.Role(this, 'LambdaExecutionRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
    });

    // DynamoDBへのアクセス権限を付与
    rankingsTable.grantReadWriteData(lambdaRole);

    // Lambda関数の共通設定
    const lambdaCommonProps = {
      runtime: lambda.Runtime.NODEJS_18_X,
      role: lambdaRole,
      timeout: cdk.Duration.seconds(30), // タイムアウトを30秒に設定
      memorySize: 1024, // メモリサイズを1GB（1024MB）に設定
      environment: {
        STAGE: stage,
        DYNAMODB_TABLE_RANKINGS: rankingsTable.tableName,
        DB_ADAPTER: 'dynamodb',
        NODE_ENV: 'production',
        // AWS_REGIONはLambdaランタイムによって自動的に設定されるため、手動で設定しない
      },
      code: lambda.Code.fromAsset(path.join(__dirname, '../../..'), {
        exclude: ['*.md', '.git', '.gitignore', 'test', '*.test.js', '*.test.ts', 'infra', 'node_modules'],
        // backend ディレクトリの内容をLambdaの資産として使用
      }),
    };

    // ランキング管理用Lambda関数
    const getRankingFunction = new lambda.Function(this, 'GetRankingFunction', {
      ...lambdaCommonProps,
      functionName: `ggj-sap-2026-team1-${stage}-getRanking`,
      handler: 'src/handlers/ranking.getRanking',
    });

    const updateRankingFunction = new lambda.Function(this, 'UpdateRankingFunction', {
      ...lambdaCommonProps,
      functionName: `ggj-sap-2026-team1-${stage}-updateRanking`,
      handler: 'src/handlers/ranking.updateRanking',
    });

    // ヘルスチェック用Lambda関数
    const healthFunction = new lambda.Function(this, 'HealthFunction', {
      ...lambdaCommonProps,
      functionName: `ggj-sap-2026-team1-${stage}-health`,
      handler: 'src/handlers/health.health',
    });

    // API Gateway REST APIを作成
    const api = new apigateway.RestApi(this, 'BackendApi', {
      restApiName: `ggj-sap-2026-team1-${stage}`,
      description: 'Backend API for GGJ SAP 2026 Team 1',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowHeaders: [
          'Content-Type',
          'Authorization',
          'X-Amz-Date',
          'X-Api-Key',
          'X-Amz-Security-Token',
        ],
        allowCredentials: false, // 認証トークンを使用する場合は true に変更
        statusCode: 200,
      },
    });

    // ランキングエンドポイント
    const rankingResource = api.root.addResource('ranking');
    const getRankingIntegration = new apigateway.LambdaIntegration(getRankingFunction, {
      proxy: true,
    });
    rankingResource.addMethod('GET', getRankingIntegration, {
      authorizationType: apigateway.AuthorizationType.NONE,
    });
    const updateRankingIntegration = new apigateway.LambdaIntegration(updateRankingFunction, {
      proxy: true,
    });
    rankingResource.addMethod('PUT', updateRankingIntegration, {
      authorizationType: apigateway.AuthorizationType.NONE,
    });

    // ヘルスチェックエンドポイント
    const healthResource = api.root.addResource('health');
    const healthIntegration = new apigateway.LambdaIntegration(healthFunction, {
      proxy: true,
    });
    healthResource.addMethod('GET', healthIntegration, {
      authorizationType: apigateway.AuthorizationType.NONE,
    });

    // 出力
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway endpoint URL',
    });

    new cdk.CfnOutput(this, 'RankingsTableName', {
      value: rankingsTable.tableName,
      description: 'DynamoDB Rankings table name',
    });
  }
}

