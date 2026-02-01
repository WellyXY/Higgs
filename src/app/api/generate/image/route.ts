import { NextRequest, NextResponse } from 'next/server';
import { initDB } from '@/lib/db';
import { generateImage, getGeneratedImage, listGeneratedImages } from '@/lib/services/seedream';

// 確保資料庫已初始化
let dbInitialized = false;
async function ensureDB() {
  if (!dbInitialized) {
    await initDB();
    dbInitialized = true;
  }
}

// POST: 生成新圖片
export async function POST(request: NextRequest) {
  try {
    await ensureDB();

    const body = await request.json();
    const { prompt, aspect_ratio = '1:1' } = body;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // 驗證長寬比
    const validAspectRatios = ['9:16', '1:1', '16:9'];
    if (!validAspectRatios.includes(aspect_ratio)) {
      return NextResponse.json(
        { error: 'Invalid aspect ratio. Use 9:16, 1:1, or 16:9' },
        { status: 400 }
      );
    }

    const result = await generateImage(prompt, aspect_ratio);

    return NextResponse.json({
      id: result.id,
      status: result.status,
      image_url: `/api/generate/image/${result.id}`,
    });
  } catch (error) {
    console.error('Image generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate image' },
      { status: 500 }
    );
  }
}

// GET: 列出所有生成的圖片
export async function GET() {
  try {
    await ensureDB();

    const images = await listGeneratedImages();

    return NextResponse.json({
      data: images.map((img) => ({
        id: img.id,
        prompt: img.prompt,
        aspect_ratio: img.aspectRatio,
        has_image: img.hasImage,
        status: img.status,
        image_url: img.hasImage ? `/api/generate/image/${img.id}` : null,
        created_at: img.createdAt,
      })),
    });
  } catch (error) {
    console.error('List images error:', error);
    return NextResponse.json(
      { error: 'Failed to list images' },
      { status: 500 }
    );
  }
}
