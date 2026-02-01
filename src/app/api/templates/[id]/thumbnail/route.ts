import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const client = await pool.connect();
  try {
    const result = await client.query(
      `SELECT thumbnail_data, thumbnail_type FROM templates WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0 || !result.rows[0].thumbnail_data) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const { thumbnail_data, thumbnail_type } = result.rows[0];

    return new NextResponse(thumbnail_data, {
      headers: {
        'Content-Type': thumbnail_type || 'image/png',
        'Cache-Control': 'public, max-age=31536000',
      },
    });
  } finally {
    client.release();
  }
}
