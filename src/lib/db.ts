import { Pool } from 'pg';
import Database from 'better-sqlite3';
import { randomUUID } from 'crypto';
import path from 'path';

// 檢查是否使用有效的 PostgreSQL URL
function isValidPostgresUrl(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'postgresql:' || parsed.protocol === 'postgres:';
  } catch {
    return false;
  }
}

const USE_SQLITE = !isValidPostgresUrl(process.env.DATABASE_URL);

// PostgreSQL pool (only created if needed)
let pool: Pool | null = null;
if (!USE_SQLITE) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });
}

// SQLite database (only created if needed)
let sqliteDb: Database.Database | null = null;
function getSqliteDb(): Database.Database {
  if (!sqliteDb) {
    const dbPath = path.join(process.cwd(), 'local.db');
    sqliteDb = new Database(dbPath);
    console.log('Using SQLite database:', dbPath);
  }
  return sqliteDb;
}

// 統一的資料庫介面
export interface DBClient {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;
  release: () => void;
}

// SQLite client wrapper
function createSqliteClient(): DBClient {
  const db = getSqliteDb();

  return {
    query: async (sql: string, params?: unknown[]) => {
      // 轉換 PostgreSQL 語法到 SQLite
      let sqliteSql = sql
        .replace(/\$(\d+)/g, '?')  // $1, $2 -> ?
        .replace(/BYTEA/g, 'BLOB')
        .replace(/SERIAL PRIMARY KEY/g, 'INTEGER PRIMARY KEY AUTOINCREMENT')
        .replace(/VARCHAR\(\d+\)/g, 'TEXT')
        .replace(/TIMESTAMP/g, 'TEXT')
        .replace(/CURRENT_TIMESTAMP/g, "datetime('now')")
        .replace(/UUID/g, 'TEXT')
        .replace(/JSONB/g, 'TEXT')
        .replace(/REFERENCES \w+\(\w+\)/g, '');  // 移除外鍵約束

      // 移除 PostgreSQL 特有的 DO $$ ... $$ 語法
      if (sqliteSql.includes('DO $$')) {
        return { rows: [] };
      }

      const isSelect = sql.trim().toUpperCase().startsWith('SELECT');
      const isInsert = sql.trim().toUpperCase().startsWith('INSERT');
      const isReturning = sql.toUpperCase().includes('RETURNING');

      // 處理 gen_random_uuid() - 每次呼叫產生新的 UUID
      sqliteSql = sqliteSql.replace(/gen_random_uuid\(\)/g, () => `'${randomUUID()}'`);

      if (isSelect) {
        const stmt = db.prepare(sqliteSql);
        const rows = stmt.all(...(params || [])) as Record<string, unknown>[];
        return { rows };
      } else if (isInsert && isReturning) {
        // 處理 INSERT ... RETURNING
        const returningMatch = sql.match(/RETURNING\s+(\w+)/i);
        const returningCol = returningMatch ? returningMatch[1] : 'id';
        const insertSql = sqliteSql.replace(/\s+RETURNING\s+\w+/i, '');

        const id = randomUUID();

        // 檢查是否需要插入 id
        if (insertSql.toLowerCase().includes('(prompt,') || insertSql.toLowerCase().includes('(source_image_id,')) {
          // 需要手動插入 id
          const modifiedSql = insertSql
            .replace(/\(prompt,/i, '(id, prompt,')
            .replace(/\(source_image_id,/i, '(id, source_image_id,')
            .replace(/VALUES\s*\(\?/i, 'VALUES (?, ?');

          const stmt = db.prepare(modifiedSql);
          stmt.run(id, ...(params || []));
          return { rows: [{ [returningCol]: id }] };
        }

        const stmt = db.prepare(insertSql);
        stmt.run(...(params || []));
        const lastId = db.prepare('SELECT last_insert_rowid() as id').get() as { id: number };
        return { rows: [{ [returningCol]: lastId.id }] };
      } else {
        const stmt = db.prepare(sqliteSql);
        stmt.run(...(params || []));
        return { rows: [] };
      }
    },
    release: () => {} // SQLite 不需要 release
  };
}

export async function getClient(): Promise<DBClient> {
  if (USE_SQLITE) {
    return createSqliteClient();
  } else {
    const client = await pool!.connect();
    return {
      query: async (sql: string, params?: unknown[]) => {
        const result = await client.query(sql, params);
        return { rows: result.rows };
      },
      release: () => client.release()
    };
  }
}

// 保持向後相容
export default {
  connect: async () => getClient()
};

export async function initDB() {
  const client = await getClient();
  try {
    // 原有的 uploads 資料表
    await client.query(`
      CREATE TABLE IF NOT EXISTS uploads (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        prompt TEXT,
        image_data BYTEA,
        image_type VARCHAR(100),
        video_data BYTEA,
        video_type VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // AI 生成的圖片資料表
    await client.query(`
      CREATE TABLE IF NOT EXISTS generated_images (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        prompt TEXT NOT NULL,
        aspect_ratio VARCHAR(10) DEFAULT '1:1',
        image_data BYTEA,
        image_type VARCHAR(100),
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // AI 生成的視頻資料表
    await client.query(`
      CREATE TABLE IF NOT EXISTS generated_videos (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        source_image_id UUID REFERENCES generated_images(id),
        prompt TEXT NOT NULL,
        video_data BYTEA,
        video_type VARCHAR(100),
        video_url TEXT,
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Templates 資料表 - 給 APP 使用
    await client.query(`
      CREATE TABLE IF NOT EXISTS templates (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(255) NOT NULL,
        thumbnail_data BYTEA,
        thumbnail_type VARCHAR(100),
        creator_avatar_data BYTEA,
        creator_avatar_type VARCHAR(100),
        use_count INT DEFAULT 0,
        category VARCHAR(50) NOT NULL,
        pipeline JSONB NOT NULL DEFAULT '[]',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // PostgreSQL 特有的 ALTER TABLE（SQLite 會跳過）
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'templates' AND column_name = 'pipeline'
        ) THEN
          ALTER TABLE templates ADD COLUMN pipeline JSONB NOT NULL DEFAULT '[]';
        END IF;
      END $$;
    `);
  } finally {
    client.release();
  }
}
