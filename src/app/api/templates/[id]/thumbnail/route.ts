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
      `SELECT thumbnail_data, thumbnail_type FROM templates WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0 || !result.rows[0].thumbnail_data) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const { thumbnail_data, thumbnail_type } = result.rows[0];

    // Ensure data is a Uint8Array for NextResponse
    const thumbnailBuffer = Buffer.isBuffer(thumbnail_data)
      ? thumbnail_data
      : Buffer.from(thumbnail_data as ArrayBuffer);
    const thumbnailData = new Uint8Array(thumbnailBuffer);

    return new NextResponse(thumbnailData, {
      headers: {
        'Content-Type': (thumbnail_type as string) || 'image/png',
        'Cache-Control': 'public, max-age=31536000',
      },
    });
  } finally {
    client.release();
  }
}
