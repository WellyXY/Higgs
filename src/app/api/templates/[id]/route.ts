import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

// DELETE - 刪除 template
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const client = await pool.connect();
  try {
    const result = await client.query(
      `DELETE FROM templates WHERE id = $1 RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } finally {
    client.release();
  }
}

// PATCH - 更新 use_count
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const client = await pool.connect();
  try {
    const result = await client.query(
      `UPDATE templates SET use_count = use_count + 1 WHERE id = $1 RETURNING use_count`,
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      useCount: result.rows[0].use_count
    });
  } finally {
    client.release();
  }
}
