import { NextRequest, NextResponse } from 'next/server';
import pool, { initDB } from '@/lib/db';

// GET - 獲取所有 templates（給 APP 使用）
export async function GET(request: NextRequest) {
  await initDB();

  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');

  const client = await pool.connect();
  try {
    let query = `
      SELECT
        id,
        title,
        thumbnail_data IS NOT NULL as has_thumbnail,
        creator_avatar_data IS NOT NULL as has_avatar,
        use_count,
        category,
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
      createdAt: row.created_at,
    }));

    return NextResponse.json({ data: templates });
  } finally {
    client.release();
  }
}

// POST - 新增 template（管理用）
export async function POST(request: NextRequest) {
  await initDB();

  const formData = await request.formData();
  const title = formData.get('title') as string;
  const category = formData.get('category') as string;
  const thumbnail = formData.get('thumbnail') as File | null;
  const creatorAvatar = formData.get('creatorAvatar') as File | null;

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

  const client = await pool.connect();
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
      `INSERT INTO templates (title, thumbnail_data, thumbnail_type, creator_avatar_data, creator_avatar_type, category)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [title, thumbnailData, thumbnailType, avatarData, avatarType, category]
    );

    return NextResponse.json({
      success: true,
      id: result.rows[0].id,
    });
  } finally {
    client.release();
  }
}
