import { NextRequest, NextResponse } from 'next/server';
import { getClient } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const client = await getClient();
  try {
    const result = await client.query(
      `SELECT creator_avatar_data, creator_avatar_type FROM templates WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0 || !result.rows[0].creator_avatar_data) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const { creator_avatar_data, creator_avatar_type } = result.rows[0];

    // Ensure data is a Uint8Array for NextResponse
    const avatarBuffer = Buffer.isBuffer(creator_avatar_data)
      ? creator_avatar_data
      : Buffer.from(creator_avatar_data as ArrayBuffer);
    const avatarData = new Uint8Array(avatarBuffer);

    return new NextResponse(avatarData, {
      headers: {
        'Content-Type': (creator_avatar_type as string) || 'image/png',
        'Cache-Control': 'public, max-age=31536000',
      },
    });
  } finally {
    client.release();
  }
}
