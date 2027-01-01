const DatabaseAdapterFactory = require('../adapters/DatabaseAdapterFactory');
const Ranking = require('../models/Ranking');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * ランキングを取得
 */
async function getRanking(event) {
    try {
        const date = event.queryStringParameters?.date || null;
        const limit = parseInt(event.queryStringParameters?.limit || '10');

        const adapter = DatabaseAdapterFactory.create();
        const rankingKey = Ranking.generateKey(date);
        
        const ranking = await adapter.getRanking(rankingKey, limit);

        return successResponse({
            date: date,
            records: ranking || []
        });
    } catch (error) {
        console.error('Error getting ranking:', error);
        return errorResponse(500, 'ランキングの取得に失敗しました', error.message);
    }
}

/**
 * ランキングに記録を追加
 */
async function updateRanking(event) {
    try {
        const body = JSON.parse(event.body || '{}');
        const { name, score } = body;

        // バリデーション
        if (!name || typeof score !== 'number') {
            return errorResponse(400, '名前とスコアは必須です');
        }

        if (!Number.isInteger(score)) {
            return errorResponse(400, 'スコアは整数である必要があります');
        }

        if (name.length > 50) {
            return errorResponse(400, '名前は50文字以内で入力してください');
        }

        const adapter = DatabaseAdapterFactory.create();
        
        const record = Ranking.createRecord(name, score);
        
        if (!Ranking.validateRecord(record)) {
            return errorResponse(400, '無効なランキングレコードです');
        }

        // タイムスタンプから日付を抽出してランキングキーを生成
        const date = Ranking.extractDateFromTimestamp(record.timestamp);
        const rankingKey = Ranking.generateKey(date);

        const updatedRanking = await adapter.updateRanking(rankingKey, record, 10);

        return successResponse({
            date: date,
            records: updatedRanking
        });
    } catch (error) {
        console.error('Error updating ranking:', error);
        return errorResponse(500, 'ランキングの更新に失敗しました', error.message);
    }
}

module.exports.getRanking = async (event) => {
    return await getRanking(event);
};

module.exports.updateRanking = async (event) => {
    return await updateRanking(event);
};

