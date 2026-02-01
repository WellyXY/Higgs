import { getClient } from '../db';

const SEEDREAM_API_KEY = process.env.SEEDREAM_API_KEY;
const SEEDREAM_SERVER_URL = process.env.SEEDREAM_SERVER_URL;
const SEEDREAM_MODEL = process.env.SEEDREAM_MODEL;

interface SeedreamResponse {
  data?: Array<{
    b64_json?: string;
    url?: string;
  }>;
  error?: {
    message: string;
  };
}

interface GenerateImageResult {
  id: string;
  status: string;
  imageData?: Buffer;
  imageType?: string;
}

// 將長寬比轉換為實際尺寸 (Seedream 要求至少 3686400 像素)
function getResolutionFromAspectRatio(aspectRatio: string): { width: number; height: number } {
  switch (aspectRatio) {
    case '9:16':
      return { width: 1440, height: 2560 };
    case '16:9':
      return { width: 2560, height: 1440 };
    case '1:1':
    default:
      return { width: 1920, height: 1920 };
  }
}

export async function generateImage(
  prompt: string,
  aspectRatio: string = '1:1'
): Promise<GenerateImageResult> {
  if (!SEEDREAM_API_KEY || !SEEDREAM_SERVER_URL || !SEEDREAM_MODEL) {
    throw new Error('Seedream API configuration is missing');
  }

  const client = await getClient();

  try {
    // 先創建一個 pending 記錄
    const insertResult = await client.query(
      `INSERT INTO generated_images (prompt, aspect_ratio, status)
       VALUES ($1, $2, 'pending')
       RETURNING id`,
      [prompt, aspectRatio]
    );
    const imageId = insertResult.rows[0].id as string;

    // 取得解析度
    const { width, height } = getResolutionFromAspectRatio(aspectRatio);

    // 呼叫 Seedream API
    const response = await fetch(`${SEEDREAM_SERVER_URL}/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SEEDREAM_API_KEY}`,
      },
      body: JSON.stringify({
        model: SEEDREAM_MODEL,
        prompt: prompt,
        size: `${width}x${height}`,
        response_format: 'b64_json',
      }),
    });

    const result: SeedreamResponse = await response.json();

    if (!response.ok || result.error) {
      // 更新狀態為失敗
      await client.query(
        `UPDATE generated_images SET status = 'failed' WHERE id = $1`,
        [imageId]
      );
      throw new Error(result.error?.message || 'Failed to generate image');
    }

    if (!result.data || result.data.length === 0 || !result.data[0].b64_json) {
      await client.query(
        `UPDATE generated_images SET status = 'failed' WHERE id = $1`,
        [imageId]
      );
      throw new Error('No image data returned from API');
    }

    // 解碼 base64 圖片資料
    const imageData = Buffer.from(result.data[0].b64_json, 'base64');
    const imageType = 'image/png';

    // 更新資料庫記錄
    await client.query(
      `UPDATE generated_images
       SET image_data = $1, image_type = $2, status = 'completed'
       WHERE id = $3`,
      [imageData, imageType, imageId]
    );

    return {
      id: imageId,
      status: 'completed',
      imageData,
      imageType,
    };
  } finally {
    client.release();
  }
}

export async function getGeneratedImage(id: string): Promise<{
  id: string;
  prompt: string;
  aspectRatio: string;
  imageData: Buffer | null;
  imageType: string | null;
  status: string;
  createdAt: Date;
} | null> {
  const client = await getClient();
  try {
    const result = await client.query(
      `SELECT id, prompt, aspect_ratio, image_data, image_type, status, created_at
       FROM generated_images
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id as string,
      prompt: row.prompt as string,
      aspectRatio: row.aspect_ratio as string,
      imageData: row.image_data as Buffer | null,
      imageType: row.image_type as string | null,
      status: row.status as string,
      createdAt: row.created_at as Date,
    };
  } finally {
    client.release();
  }
}

export async function listGeneratedImages(): Promise<Array<{
  id: string;
  prompt: string;
  aspectRatio: string;
  hasImage: boolean;
  status: string;
  createdAt: Date;
}>> {
  const client = await getClient();
  try {
    const result = await client.query(
      `SELECT id, prompt, aspect_ratio, image_data IS NOT NULL as has_image, status, created_at
       FROM generated_images
       ORDER BY created_at DESC
       LIMIT 50`
    );

    return result.rows.map((row) => ({
      id: row.id as string,
      prompt: row.prompt as string,
      aspectRatio: row.aspect_ratio as string,
      hasImage: row.has_image as boolean,
      status: row.status as string,
      createdAt: row.created_at as Date,
    }));
  } finally {
    client.release();
  }
}

// img2img: Generate a new image based on a source image and prompt
export async function generateImageFromImage(
  sourceImageBase64: string,
  prompt: string,
  aspectRatio: string = '1:1'
): Promise<{
  imageData: Buffer;
  imageType: string;
}> {
  if (!SEEDREAM_API_KEY || !SEEDREAM_SERVER_URL || !SEEDREAM_MODEL) {
    throw new Error('Seedream API configuration is missing');
  }

  const { width, height } = getResolutionFromAspectRatio(aspectRatio);

  // Call Seedream API for img2img (image edit endpoint)
  const response = await fetch(`${SEEDREAM_SERVER_URL}/images/edits`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SEEDREAM_API_KEY}`,
    },
    body: JSON.stringify({
      model: SEEDREAM_MODEL,
      prompt: prompt,
      image: sourceImageBase64,
      size: `${width}x${height}`,
      response_format: 'b64_json',
    }),
  });

  const result: SeedreamResponse = await response.json();

  if (!response.ok || result.error) {
    throw new Error(result.error?.message || 'Failed to generate image from image');
  }

  if (!result.data || result.data.length === 0 || !result.data[0].b64_json) {
    throw new Error('No image data returned from API');
  }

  const imageData = Buffer.from(result.data[0].b64_json, 'base64');
  const imageType = 'image/png';

  return {
    imageData,
    imageType,
  };
}
