/**
 * データベースアダプタのインターフェース
 */
class IDatabaseAdapter {
    /**
     * ランキングを取得
     * @param {string} rankingKey - ランキングキー
     * @param {number} limit - 取得件数
     * @returns {Promise<Array>} ランキングレコードの配列
     */
    async getRanking(rankingKey, limit = 10) {
        throw new Error('getRanking method must be implemented');
    }

    /**
     * ランキングに記録を追加
     * @param {string} rankingKey - ランキングキー
     * @param {Object} record - ランキングレコード
     * @param {number} limit - 保持する最大件数
     * @returns {Promise<Array>} 更新後のランキングレコードの配列
     */
    async updateRanking(rankingKey, record, limit = 10) {
        throw new Error('updateRanking method must be implemented');
    }
}

module.exports = IDatabaseAdapter;

