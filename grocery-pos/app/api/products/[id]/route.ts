import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json();
  const { name, category_id, price, cost, stock, low_stock_threshold, unit, barcode } = body;
  const id = parseInt(params.id);

  try {
    const result = await sql`
      UPDATE products
      SET name = ${name}, category_id = ${category_id}, price = ${price},
          cost = ${cost}, stock = ${stock}, low_stock_threshold = ${low_stock_threshold},
          unit = ${unit}, barcode = ${barcode}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  try {
    await sql`UPDATE products SET is_active = false WHERE id = ${id}`;
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
