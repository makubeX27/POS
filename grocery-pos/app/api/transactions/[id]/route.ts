import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  try {
    const txResult = await sql`SELECT * FROM transactions WHERE id = ${id}`;
    if (txResult.rows.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const itemsResult = await sql`
      SELECT * FROM transaction_items WHERE transaction_id = ${id}
    `;
    return NextResponse.json({ ...txResult.rows[0], items: itemsResult.rows });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch transaction' }, { status: 500 });
  }
}
