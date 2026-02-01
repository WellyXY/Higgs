import { NextRequest, NextResponse } from 'next/server';
import { initDB } from '@/lib/db';
import { getGeneratedImage } from '@/lib/services/seedream';

// 確保資料庫已初始化
let dbInitialized = false;
async function ensureDB() {
  if (!dbInitialized) {
    await initDB();
    dbInitialized = true;
  }
}

// GET: 取得單一圖片
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDB();

    const { id } = await params;
    const image = await getGeneratedImage(id);

    if (!image) {
      return NextResponse.json(
        { error: 'Image not found' },
        { status: 404 }
      );
    }

    // 如果請求的是圖片資料（透過 accept header 或 query param）
    const url = new URL(request.url);
    const wantsBinary = url.searchParams.get('format') === 'binary' ||
      request.headers.get('accept')?.includes('image/');

    if (wantsBinary && image.imageData) {
      return new NextResponse(new Uint8Array(image.imageData), {
        headers: {
          'Content-Type': image.imageType || 'image/png',
          'Cache-Control': 'public, max-age=31536000',
        },
      });
    }

    // 回傳 JSON 資訊
    return NextResponse.json({
      id: image.id,
      prompt: image.prompt,
      aspect_ratio: image.aspectRatio,
      status: image.status,
      has_image: !!image.imageData,
      image_url: image.imageData ? `/api/generate/image/${image.id}?format=binary` : null,
      created_at: image.createdAt,
    });
  } catch (error) {
    console.error('Get image error:', error);
    return NextResponse.json(
      { error: 'Failed to get image' },
      { status: 500 }
    );
  }
}
