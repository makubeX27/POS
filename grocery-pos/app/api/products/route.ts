import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const lowStock = searchParams.get('lowStock') === 'true';

  try {
    let query;
    if (search) {
      query = await sql`
        SELECT p.*, c.name as category_name, c.color as category_color
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = true
          AND (p.name ILIKE ${'%' + search + '%'} OR p.barcode ILIKE ${'%' + search + '%'})
        ORDER BY p.name
        LIMIT 50
      `;
    } else if (category) {
      query = await sql`
        SELECT p.*, c.name as category_name, c.color as category_color
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = true AND p.category_id = ${parseInt(category)}
        ORDER BY p.name
      `;
    } else if (lowStock) {
      query = await sql`
        SELECT p.*, c.name as category_name, c.color as category_color
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = true AND p.stock <= p.low_stock_threshold
        ORDER BY p.stock ASC
      `;
    } else {
      query = await sql`
        SELECT p.*, c.name as category_name, c.color as category_color
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = true
        ORDER BY p.name
      `;
    }

    return NextResponse.json(query.rows);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { barcode, name, category_id, price, cost, stock, low_stock_threshold, unit } = body;

  try {
    const result = await sql`
      INSERT INTO products (barcode, name, category_id, price, cost, stock, low_stock_threshold, unit)
      VALUES (${barcode}, ${name}, ${category_id}, ${price}, ${cost}, ${stock}, ${low_stock_threshold || 10}, ${unit || 'pcs'})
      RETURNING *
    `;
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error: unknown) {
    const err = error as { code?: string };
    if (err.code === '23505') {
      return NextResponse.json({ error: 'Barcode already exists' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
