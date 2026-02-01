import { NextRequest, NextResponse } from 'next/server';
import { getClient, initDB } from '@/lib/db';

// GET - 獲取所有 templates（給 APP 使用）
export async function GET(request: NextRequest) {
  await initDB();

  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');

  const client = await getClient();
  try {
    let query = `
      SELECT
        id,
        title,
        thumbnail_data IS NOT NULL as has_thumbnail,
        creator_avatar_data IS NOT NULL as has_avatar,
        use_count,
        category,
        pipeline,
        created_at
      FROM templates
    `;
    const params: string[] = [];

    if (category) {
      query += ` WHERE category = $1`;
      params.push(category);
    }

    query += ` ORDER BY created_at DESC`;

    const result = await client.query(query, params);

    // 轉換成 APP 需要的格式
    const templates = result.rows.map((row) => ({
      id: row.id,
      title: row.title,
      thumbnailURL: row.has_thumbnail ? `/api/templates/${row.id}/thumbnail` : null,
      creatorAvatarURL: row.has_avatar ? `/api/templates/${row.id}/avatar` : null,
      useCount: row.use_count,
      category: row.category,
      pipeline: row.pipeline || [],
      createdAt: row.created_at,
    }));

    return NextResponse.json({ data: templates });
  } finally {
    client.release();
  }
}

// Pipeline step type definition
interface PipelineStep {
  type: 'generate_image' | 'generate_video';
  prompt: string;
  model?: string;
  aspectRatio?: string;
  inputSource?: 'user_image' | 'previous_step';
}

// POST - 新增 template（管理用）
export async function POST(request: NextRequest) {
  await initDB();

  const formData = await request.formData();
  const title = formData.get('title') as string;
  const category = formData.get('category') as string;
  const thumbnail = formData.get('thumbnail') as File | null;
  const creatorAvatar = formData.get('creatorAvatar') as File | null;
  const pipelineJson = formData.get('pipeline') as string | null;

  if (!title || !category) {
    return NextResponse.json(
      { error: '標題和分類為必填' },
      { status: 400 }
    );
  }

  const validCategories = ['mustTry', 'newTrending', 'topOfWeek', 'visualEffect'];
  if (!validCategories.includes(category)) {
    return NextResponse.json(
      { error: '無效的分類' },
      { status: 400 }
    );
  }

  // Parse and validate pipeline
  let pipeline: PipelineStep[] = [];
  if (pipelineJson) {
    try {
      pipeline = JSON.parse(pipelineJson);
      if (!Array.isArray(pipeline)) {
        return NextResponse.json(
          { error: 'Pipeline 必須是陣列' },
          { status: 400 }
        );
      }
      // Validate each step
      for (const step of pipeline) {
        if (!step.type || !['generate_image', 'generate_video'].includes(step.type)) {
          return NextResponse.json(
            { error: 'Pipeline 步驟類型無效' },
            { status: 400 }
          );
        }
        if (!step.prompt || typeof step.prompt !== 'string') {
          return NextResponse.json(
            { error: 'Pipeline 步驟必須包含 prompt' },
            { status: 400 }
          );
        }
      }
    } catch {
      return NextResponse.json(
        { error: 'Pipeline JSON 格式無效' },
        { status: 400 }
      );
    }
  }

  const client = await getClient();
  try {
    let thumbnailData: Buffer | null = null;
    let thumbnailType: string | null = null;
    let avatarData: Buffer | null = null;
    let avatarType: string | null = null;

    if (thumbnail) {
      const bytes = await thumbnail.arrayBuffer();
      thumbnailData = Buffer.from(bytes);
      thumbnailType = thumbnail.type;
    }

    if (creatorAvatar) {
      const bytes = await creatorAvatar.arrayBuffer();
      avatarData = Buffer.from(bytes);
      avatarType = creatorAvatar.type;
    }

    const result = await client.query(
      `INSERT INTO templates (title, thumbnail_data, thumbnail_type, creator_avatar_data, creator_avatar_type, category, pipeline)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [title, thumbnailData, thumbnailType, avatarData, avatarType, category, JSON.stringify(pipeline)]
    );

    return NextResponse.json({
      success: true,
      id: result.rows[0].id,
    });
  } finally {
    client.release();
  }
}
