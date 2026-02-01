import { NextRequest, NextResponse } from 'next/server';
import { initDB } from '@/lib/db';
import { generateVideo, listGeneratedVideos } from '@/lib/services/parrot';

// 確保資料庫已初始化
let dbInitialized = false;
async function ensureDB() {
  if (!dbInitialized) {
    await initDB();
    dbInitialized = true;
  }
}

// POST: 生成新視頻
export async function POST(request: NextRequest) {
  try {
    await ensureDB();

    const body = await request.json();
    const { image_id, prompt } = body;

    if (!image_id || typeof image_id !== 'string') {
      return NextResponse.json(
        { error: 'Image ID is required' },
        { status: 400 }
      );
    }

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const result = await generateVideo(image_id, prompt);

    return NextResponse.json({
      id: result.id,
      status: result.status,
      video_url: result.videoUrl,
    });
  } catch (error) {
    console.error('Video generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate video' },
      { status: 500 }
    );
  }
}

// GET: 列出所有生成的視頻
export async function GET() {
  try {
    await ensureDB();

    const videos = await listGeneratedVideos();

    return NextResponse.json({
      data: videos.map((vid) => ({
        id: vid.id,
        source_image_id: vid.sourceImageId,
        prompt: vid.prompt,
        video_url: vid.videoUrl,
        status: vid.status,
        created_at: vid.createdAt,
      })),
    });
  } catch (error) {
    console.error('List videos error:', error);
    return NextResponse.json(
      { error: 'Failed to list videos' },
      { status: 500 }
    );
  }
}
