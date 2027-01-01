const fs = require('fs').promises;
const path = require('path');
const IDatabaseAdapter = require('./IDatabaseAdapter');

/**
 * ローカルJSONファイルアダプタ（開発用）
 */
class JsonFileAdapter extends IDatabaseAdapter {
    constructor(dataDir = './data') {
        super();
        this.dataDir = dataDir;
        this.rankingsFile = path.join(dataDir, 'rankings.json');
        this.init();
    }

    /**
     * データディレクトリとファイルを初期化
     */
    async init() {
        try {
            await fs.mkdir(this.dataDir, { recursive: true });
            
            // ファイルが存在しない場合は空の配列/オブジェクトで初期化
            try {
                await fs.access(this.rankingsFile);
            } catch {
                await fs.writeFile(this.rankingsFile, JSON.stringify({}, null, 2));
            }
        } catch (error) {
            console.error('Error initializing JSON adapter:', error);
        }
    }

    /**
     * JSONファイルを読み込む
     */
    async readFile(filePath) {
        try {
            const data = await fs.readFile(filePath, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            return {};
        }
    }

    /**
     * JSONファイルに書き込む
     */
    async writeFile(filePath, data) {
        await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
    }

    /**
     * ランキングを取得
     */
    async getRanking(rankingKey, limit = 10) {
        const rankings = await this.readFile(this.rankingsFile);
        if (!rankings[rankingKey] || !rankings[rankingKey].records) {
            return [];
        }
        
        const records = rankings[rankingKey].records;
        return records
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);
    }

    /**
     * ランキングに記録を追加
     */
    async updateRanking(rankingKey, record, limit = 10) {
        const rankings = await this.readFile(this.rankingsFile);
        
        if (!rankings[rankingKey]) {
            rankings[rankingKey] = { records: [] };
        }
        
        let records = rankings[rankingKey].records || [];
        records.push(record);
        records.sort((a, b) => b.score - a.score);
        records = records.slice(0, limit);
        
        rankings[rankingKey] = {
            records,
            updatedAt: new Date().toISOString()
        };
        
        await this.writeFile(this.rankingsFile, rankings);
        return records;
    }
}

module.exports = JsonFileAdapter;

