import pool from '../db';
import { getGeneratedImage } from './seedream';

const PARROT_API_KEY = process.env.PARROT_API_KEY;
const PARROT_API_URL = process.env.PARROT_API_URL;

interface ParrotResponse {
  video?: {
    url?: string;
    resultUrl?: string;
  };
  resultUrl?: string;
  url?: string;
  error?: {
    message: string;
  };
}

interface GenerateVideoResult {
  id: string;
  status: string;
  videoUrl?: string;
}

export async function generateVideo(
  imageId: string,
  prompt: string
): Promise<GenerateVideoResult> {
  if (!PARROT_API_KEY || !PARROT_API_URL) {
    throw new Error('Parrot API configuration is missing');
  }

  // 取得來源圖片
  const sourceImage = await getGeneratedImage(imageId);
  if (!sourceImage || !sourceImage.imageData) {
    throw new Error('Source image not found or has no data');
  }

  const client = await pool.connect();

  try {
    // 先創建一個 pending 記錄
    const insertResult = await client.query(
      `INSERT INTO generated_videos (source_image_id, prompt, status)
       VALUES ($1, $2, 'pending')
       RETURNING id`,
      [imageId, prompt]
    );
    const videoId = insertResult.rows[0].id;

    // 將圖片轉換為 base64 data URL
    const imageBase64 = sourceImage.imageData.toString('base64');
    const imageDataUrl = `data:${sourceImage.imageType};base64,${imageBase64}`;

    // 呼叫 Parrot API
    const response = await fetch(PARROT_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${PARROT_API_KEY}`,
      },
      body: JSON.stringify({
        image: imageDataUrl,
        promptText: prompt,
      }),
    });

    const result: ParrotResponse = await response.json();

    if (!response.ok || result.error) {
      // 更新狀態為失敗
      await client.query(
        `UPDATE generated_videos SET status = 'failed' WHERE id = $1`,
        [videoId]
      );
      throw new Error(result.error?.message || 'Failed to generate video');
    }

    // 取得視頻 URL（根據 API 回傳格式取得）
    const videoUrl = result.video?.url || result.video?.resultUrl || result.resultUrl || result.url;

    if (!videoUrl) {
      await client.query(
        `UPDATE generated_videos SET status = 'failed' WHERE id = $1`,
        [videoId]
      );
      throw new Error('No video URL returned from API');
    }

    // 更新資料庫記錄
    await client.query(
      `UPDATE generated_videos
       SET video_url = $1, status = 'completed'
       WHERE id = $2`,
      [videoUrl, videoId]
    );

    return {
      id: videoId,
      status: 'completed',
      videoUrl,
    };
  } finally {
    client.release();
  }
}

export async function getGeneratedVideo(id: string): Promise<{
  id: string;
  sourceImageId: string;
  prompt: string;
  videoUrl: string | null;
  status: string;
  createdAt: Date;
} | null> {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `SELECT id, source_image_id, prompt, video_url, status, created_at
       FROM generated_videos
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      sourceImageId: row.source_image_id,
      prompt: row.prompt,
      videoUrl: row.video_url,
      status: row.status,
      createdAt: row.created_at,
    };
  } finally {
    client.release();
  }
}

export async function listGeneratedVideos(): Promise<Array<{
  id: string;
  sourceImageId: string;
  prompt: string;
  videoUrl: string | null;
  status: string;
  createdAt: Date;
}>> {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `SELECT id, source_image_id, prompt, video_url, status, created_at
       FROM generated_videos
       ORDER BY created_at DESC
       LIMIT 50`
    );

    return result.rows.map((row) => ({
      id: row.id,
      sourceImageId: row.source_image_id,
      prompt: row.prompt,
      videoUrl: row.video_url,
      status: row.status,
      createdAt: row.created_at,
    }));
  } finally {
    client.release();
  }
}
