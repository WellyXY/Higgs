import { getClient } from '../db';
import { getGeneratedImage } from './seedream';

const PARROT_API_KEY = process.env.PARROT_API_KEY;
const PARROT_API_URL = process.env.PARROT_API_URL;
const PARROT_BASE_URL = 'https://parrot.pika.art';

interface SubmitResponse {
  video_id?: string;
  id?: string;
  error?: { message: string };
}

interface StatusResponse {
  id: string;
  status: string;
  url?: string;  // API 回傳 url 而非 video_url
  video_url?: string;
  thumbnail_url?: string;
  duration?: number;
  progress?: number;
  error?: { message: string };
}

interface GenerateVideoResult {
  id: string;
  status: string;
  videoUrl?: string;
}

// 輪詢間隔和最大次數
const POLL_INTERVAL_MS = 3000; // 3 秒
const MAX_POLL_ATTEMPTS = 60; // 最多 3 分鐘

// 等待函數
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 查詢視頻狀態
async function checkVideoStatus(jobId: string): Promise<StatusResponse> {
  const response = await fetch(`${PARROT_BASE_URL}/api/v1/generate/v0/videos/${jobId}`, {
    method: 'GET',
    headers: {
      'X-API-KEY': PARROT_API_KEY!,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(`Status check failed: ${JSON.stringify(result)}`);
  }

  return result as StatusResponse;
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

  const client = await getClient();

  try {
    // 先創建一個 pending 記錄
    const insertResult = await client.query(
      `INSERT INTO generated_videos (source_image_id, prompt, status)
       VALUES ($1, $2, 'pending')
       RETURNING id`,
      [imageId, prompt]
    );
    const videoId = insertResult.rows[0].id as string;

    // 建立 FormData，用 multipart/form-data 傳送
    const formData = new FormData();

    // 將圖片 Buffer 轉為 Blob (先轉成 Uint8Array)
    const imageUint8 = new Uint8Array(sourceImage.imageData);
    const imageBlob = new Blob([imageUint8], {
      type: sourceImage.imageType || 'image/png'
    });
    formData.append('image', imageBlob, 'image.png');
    formData.append('promptText', prompt);

    // Step 1: 提交生成請求
    const response = await fetch(PARROT_API_URL, {
      method: 'POST',
      headers: {
        'X-API-KEY': PARROT_API_KEY,
      },
      body: formData,
    });

    const resultText = await response.text();
    let submitResult: SubmitResponse;
    try {
      submitResult = JSON.parse(resultText);
    } catch {
      throw new Error(`Invalid JSON response: ${resultText.slice(0, 200)}`);
    }

    if (!response.ok || submitResult.error) {
      await client.query(
        `UPDATE generated_videos SET status = 'failed' WHERE id = $1`,
        [videoId]
      );
      const errorMsg = submitResult.error?.message || JSON.stringify(submitResult).slice(0, 200);
      throw new Error(`Parrot API error (${response.status}): ${errorMsg}`);
    }

    // 取得 job ID
    const jobId = submitResult.video_id || submitResult.id;
    if (!jobId) {
      await client.query(
        `UPDATE generated_videos SET status = 'failed' WHERE id = $1`,
        [videoId]
      );
      throw new Error(`No job ID in response: ${JSON.stringify(submitResult)}`);
    }

    // 更新狀態為 processing
    await client.query(
      `UPDATE generated_videos SET status = 'processing' WHERE id = $1`,
      [videoId]
    );

    // Step 2: 輪詢查詢狀態
    let videoUrl: string | undefined;
    for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
      await sleep(POLL_INTERVAL_MS);

      const statusResult = await checkVideoStatus(jobId);

      // 檢查是否完成
      if (['finished', 'completed', 'done'].includes(statusResult.status)) {
        videoUrl = statusResult.url || statusResult.video_url;
        break;
      }

      // 檢查是否失敗
      if (statusResult.status === 'failed') {
        await client.query(
          `UPDATE generated_videos SET status = 'failed' WHERE id = $1`,
          [videoId]
        );
        throw new Error(`Video generation failed: ${statusResult.error?.message || 'Unknown error'}`);
      }

      // 仍在處理中，繼續輪詢
      console.log(`Video ${jobId} status: ${statusResult.status} (attempt ${attempt + 1}/${MAX_POLL_ATTEMPTS})`);
    }

    if (!videoUrl) {
      await client.query(
        `UPDATE generated_videos SET status = 'failed' WHERE id = $1`,
        [videoId]
      );
      throw new Error('Video generation timed out');
    }

    // Step 3: 更新資料庫記錄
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
  const client = await getClient();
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
      id: row.id as string,
      sourceImageId: row.source_image_id as string,
      prompt: row.prompt as string,
      videoUrl: row.video_url as string | null,
      status: row.status as string,
      createdAt: row.created_at as Date,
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
  const client = await getClient();
  try {
    const result = await client.query(
      `SELECT id, source_image_id, prompt, video_url, status, created_at
       FROM generated_videos
       ORDER BY created_at DESC
       LIMIT 50`
    );

    return result.rows.map((row) => ({
      id: row.id as string,
      sourceImageId: row.source_image_id as string,
      prompt: row.prompt as string,
      videoUrl: row.video_url as string | null,
      status: row.status as string,
      createdAt: row.created_at as Date,
    }));
  } finally {
    client.release();
  }
}
