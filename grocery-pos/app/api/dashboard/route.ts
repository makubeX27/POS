import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const [todaySales, totalProducts, lowStock, recentTx] = await Promise.all([
      sql`
        SELECT
          COALESCE(SUM(total), 0) as revenue,
          COUNT(*) as count
        FROM transactions
        WHERE DATE(created_at) = CURRENT_DATE AND status = 'completed'
      `,
      sql`SELECT COUNT(*) as count FROM products WHERE is_active = true`,
      sql`SELECT COUNT(*) as count FROM products WHERE is_active = true AND stock <= low_stock_threshold`,
      sql`
        SELECT id, transaction_number, total, payment_method, created_at
        FROM transactions
        ORDER BY created_at DESC
        LIMIT 5
      `,
    ]);

    const weekSales = await sql`
      SELECT
        DATE(created_at) as date,
        SUM(total) as revenue,
        COUNT(*) as count
      FROM transactions
      WHERE created_at >= NOW() - INTERVAL '7 days' AND status = 'completed'
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `;

    return NextResponse.json({
      today: {
        revenue: parseFloat(todaySales.rows[0].revenue),
        transactions: parseInt(todaySales.rows[0].count),
      },
      totalProducts: parseInt(totalProducts.rows[0].count),
      lowStockCount: parseInt(lowStock.rows[0].count),
      recentTransactions: recentTx.rows,
      weekSales: weekSales.rows,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
