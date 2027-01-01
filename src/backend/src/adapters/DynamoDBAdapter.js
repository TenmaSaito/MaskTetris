const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand, DeleteCommand, QueryCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb');
const IDatabaseAdapter = require('./IDatabaseAdapter');

/**
 * DynamoDBアダプタ
 */
class DynamoDBAdapter extends IDatabaseAdapter {
    constructor() {
        super();
        const client = new DynamoDBClient({
            region: process.env.AWS_REGION || 'ap-northeast-1'
        });
        this.docClient = DynamoDBDocumentClient.from(client);
        this.rankingsTable = process.env.DYNAMODB_TABLE_RANKINGS;
    }

    /**
     * ランキングを取得
     */
    async getRanking(rankingKey, limit = 10) {
        try {
            const command = new GetCommand({
                TableName: this.rankingsTable,
                Key: { rankingKey }
            });
            const result = await this.docClient.send(command);
            
            if (!result.Item || !result.Item.records) {
                return [];
            }
            
            // スコアでソート（降順）してlimit件まで返す
            const sortedRecords = [...result.Item.records]
                .sort((a, b) => b.score - a.score)
                .slice(0, limit);
            
            return sortedRecords;
        } catch (error) {
            console.error('Error getting ranking:', error);
            throw error;
        }
    }

    /**
     * ランキングに記録を追加
     */
    async updateRanking(rankingKey, record, limit = 10) {
        try {
            // 既存のランキングを取得
            const command = new GetCommand({
                TableName: this.rankingsTable,
                Key: { rankingKey }
            });
            const result = await this.docClient.send(command);
            
            let records = [];
            if (result.Item && result.Item.records) {
                records = result.Item.records;
            }
            
            // 新しい記録を追加
            records.push(record);
            
            // スコアでソート（降順）
            records.sort((a, b) => b.score - a.score);
            
            // 上位limit件のみ保持
            const topRecords = records.slice(0, limit);
            
            // ランキングを更新
            const updateCommand = new PutCommand({
                TableName: this.rankingsTable,
                Item: {
                    rankingKey,
                    records: topRecords,
                    updatedAt: new Date().toISOString()
                }
            });
            await this.docClient.send(updateCommand);
            
            return topRecords;
        } catch (error) {
            console.error('Error updating ranking:', error);
            throw error;
        }
    }
}

module.exports = DynamoDBAdapter;

