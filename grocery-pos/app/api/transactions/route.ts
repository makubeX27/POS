import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

function generateTransactionNumber(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const time = now.getTime().toString().slice(-6);
  return `TXN-${date}-${time}`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get('limit') || '20');
  const date = searchParams.get('date');

  try {
    let result;
    if (date) {
      result = await sql`
        SELECT * FROM transactions
        WHERE DATE(created_at) = ${date}
        ORDER BY created_at DESC
        LIMIT ${limit}
      `;
    } else {
      result = await sql`
        SELECT * FROM transactions
        ORDER BY created_at DESC
        LIMIT ${limit}
      `;
    }
    return NextResponse.json(result.rows);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { items, payment_method, amount_tendered, discount, tax_rate, cashier_name, notes } = body;

  if (!items || items.length === 0) {
    return NextResponse.json({ error: 'No items in cart' }, { status: 400 });
  }

  const subtotal = items.reduce((sum: number, item: { unit_price: number; quantity: number; discount: number }) =>
    sum + (item.unit_price * item.quantity - item.discount), 0);
  const discountAmount = discount || 0;
  const taxAmount = ((subtotal - discountAmount) * (tax_rate || 0)) / 100;
  const total = subtotal - discountAmount + taxAmount;
  const changeGiven = amount_tendered ? amount_tendered - total : 0;

  try {
    // Create transaction
    const txResult = await sql`
      INSERT INTO transactions
        (transaction_number, subtotal, discount, tax, total, payment_method,
         amount_tendered, change_given, cashier_name, notes)
      VALUES
        (${generateTransactionNumber()}, ${subtotal}, ${discountAmount}, ${taxAmount},
         ${total}, ${payment_method || 'cash'}, ${amount_tendered || total},
         ${changeGiven}, ${cashier_name || 'Cashier'}, ${notes || ''})
      RETURNING *
    `;

    const transaction = txResult.rows[0];

    // Insert items and update stock
    for (const item of items) {
      await sql`
        INSERT INTO transaction_items
          (transaction_id, product_id, product_name, quantity, unit_price, discount, subtotal)
        VALUES
          (${transaction.id}, ${item.product_id}, ${item.product_name},
           ${item.quantity}, ${item.unit_price}, ${item.discount || 0},
           ${item.unit_price * item.quantity - (item.discount || 0)})
      `;

      // Deduct stock
      await sql`
        UPDATE products SET stock = stock - ${item.quantity}
        WHERE id = ${item.product_id}
      `;

      // Log stock adjustment
      await sql`
        INSERT INTO stock_adjustments (product_id, adjustment_type, quantity, reason)
        VALUES (${item.product_id}, 'sale', ${-item.quantity}, ${`Sale: ${transaction.transaction_number}`})
      `;
    }

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to process transaction' }, { status: 500 });
  }
}
