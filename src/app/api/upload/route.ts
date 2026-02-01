import { NextRequest, NextResponse } from 'next/server';
import pool, { initDB } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    await initDB();

    const formData = await request.formData();
    const name = formData.get('name') as string;
    const prompt = formData.get('prompt') as string;
    const image = formData.get('image') as File | null;
    const video = formData.get('video') as File | null;

    if (!name) {
      return NextResponse.json({ error: '名稱為必填' }, { status: 400 });
    }

    let imageBuffer: Buffer | null = null;
    let imageType: string | null = null;
    let videoBuffer: Buffer | null = null;
    let videoType: string | null = null;

    if (image && image.size > 0) {
      const arrayBuffer = await image.arrayBuffer();
      imageBuffer = Buffer.from(arrayBuffer);
      imageType = image.type;
    }

    if (video && video.size > 0) {
      const arrayBuffer = await video.arrayBuffer();
      videoBuffer = Buffer.from(arrayBuffer);
      videoType = video.type;
    }

    const client = await pool.connect();
    try {
      const result = await client.query(
        `INSERT INTO uploads (name, prompt, image_data, image_type, video_data, video_type)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, name, prompt, created_at`,
        [name, prompt, imageBuffer, imageType, videoBuffer, videoType]
      );

      return NextResponse.json({
        success: true,
        data: result.rows[0],
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: '上傳失敗', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await initDB();

    const client = await pool.connect();
    try {
      const result = await client.query(
        `SELECT id, name, prompt,
                image_type IS NOT NULL as has_image,
                video_type IS NOT NULL as has_video,
                created_at
         FROM uploads
         ORDER BY created_at DESC`
      );

      return NextResponse.json({ data: result.rows });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Fetch error:', error);
    return NextResponse.json(
      { error: '獲取資料失敗' },
      { status: 500 }
    );
  }
}
