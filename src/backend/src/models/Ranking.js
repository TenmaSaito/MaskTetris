/**
 * ランキングデータモデル
 */
class Ranking {
    /**
     * ランキングレコードを作成
     * @param {string} name - プレイヤー名
     * @param {number} score - スコア
     * @returns {Object} ランキングレコード
     */
    static createRecord(name, score) {
        return {
            name: name,
            score: score,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * タイムスタンプから日付を抽出（YYYY-MM-DD形式）
     * @param {string} timestamp - ISO 8601形式のタイムスタンプ
     * @returns {string} 日付文字列（YYYY-MM-DD形式）
     */
    static extractDateFromTimestamp(timestamp) {
        if (!timestamp) return null;
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    /**
     * ランキングキーを生成
     * @param {string} date - 日付（YYYY-MM-DD形式、nullの場合は全期間）
     * @returns {string} ランキングキー
     */
    static generateKey(date = null) {
        if (date) {
            return `ranking_${date}`;
        }
        return 'ranking_all';
    }

    /**
     * ランキングレコードを検証
     * @param {Object} record - ランキングレコード
     * @returns {boolean} 有効な場合はtrue
     */
    static validateRecord(record) {
        return record &&
            typeof record.score === 'number' &&
            Number.isInteger(record.score) &&
            typeof record.name === 'string' &&
            record.name.length > 0 &&
            record.name.length <= 50 &&
            typeof record.timestamp === 'string';
    }
}

module.exports = Ranking;

