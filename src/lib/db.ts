import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

export default pool;

export async function initDB() {
  const client = await pool.connect();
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
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } finally {
    client.release();
  }
}
