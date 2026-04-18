import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function POST() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        color VARCHAR(7) DEFAULT '#6366f1',
        icon VARCHAR(50) DEFAULT '🏷️',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        barcode VARCHAR(100) UNIQUE,
        name VARCHAR(200) NOT NULL,
        category_id INTEGER REFERENCES categories(id),
        price DECIMAL(10,2) NOT NULL,
        cost DECIMAL(10,2) DEFAULT 0,
        stock INTEGER NOT NULL DEFAULT 0,
        low_stock_threshold INTEGER DEFAULT 10,
        unit VARCHAR(50) DEFAULT 'pcs',
        image_url TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        transaction_number VARCHAR(50) UNIQUE NOT NULL,
        subtotal DECIMAL(10,2) NOT NULL,
        discount DECIMAL(10,2) DEFAULT 0,
        tax DECIMAL(10,2) DEFAULT 0,
        total DECIMAL(10,2) NOT NULL,
        payment_method VARCHAR(50) DEFAULT 'cash',
        amount_tendered DECIMAL(10,2),
        change_given DECIMAL(10,2),
        cashier_name VARCHAR(100),
        notes TEXT,
        status VARCHAR(20) DEFAULT 'completed',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS transaction_items (
        id SERIAL PRIMARY KEY,
        transaction_id INTEGER REFERENCES transactions(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id),
        product_name VARCHAR(200) NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price DECIMAL(10,2) NOT NULL,
        discount DECIMAL(10,2) DEFAULT 0,
        subtotal DECIMAL(10,2) NOT NULL
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS stock_adjustments (
        id SERIAL PRIMARY KEY,
        product_id INTEGER REFERENCES products(id),
        adjustment_type VARCHAR(50) NOT NULL,
        quantity INTEGER NOT NULL,
        reason TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    // Seed categories
    await sql`
      INSERT INTO categories (name, color, icon) VALUES
        ('Fruits & Vegetables', '#22c55e', '🥦'),
        ('Dairy & Eggs', '#f59e0b', '🥛'),
        ('Meat & Seafood', '#ef4444', '🥩'),
        ('Bakery', '#d97706', '🍞'),
        ('Beverages', '#3b82f6', '🥤'),
        ('Snacks', '#8b5cf6', '🍿'),
        ('Frozen Foods', '#06b6d4', '🧊'),
        ('Household', '#6b7280', '🧹')
      ON CONFLICT (name) DO NOTHING
    `;

    // Seed sample products
    await sql`
      INSERT INTO products (barcode, name, category_id, price, cost, stock, unit) VALUES
        ('8901', 'Banana (per kg)', 1, 89.00, 45.00, 150, 'kg'),
        ('8902', 'Apple Red (per kg)', 1, 189.00, 95.00, 80, 'kg'),
        ('8903', 'Tomato (per kg)', 1, 75.00, 35.00, 120, 'kg'),
        ('8904', 'Potato (per kg)', 1, 60.00, 30.00, 200, 'kg'),
        ('8905', 'White Onion (per kg)', 1, 95.00, 50.00, 100, 'kg'),
        ('8906', 'Fresh Milk 1L', 2, 115.00, 85.00, 60, 'pcs'),
        ('8907', 'Cheese Slice 165g', 2, 125.00, 90.00, 40, 'pcs'),
        ('8908', 'Eggs (12pcs)', 2, 115.00, 80.00, 80, 'tray'),
        ('8909', 'Pork Belly (per kg)', 3, 320.00, 220.00, 50, 'kg'),
        ('8910', 'Chicken Breast (per kg)', 3, 220.00, 150.00, 60, 'kg'),
        ('8911', 'Tasty Bread Loaf', 4, 65.00, 42.00, 30, 'pcs'),
        ('8912', 'Pandesal 10pcs', 4, 35.00, 20.00, 50, 'bag'),
        ('8913', 'Coke 1.5L', 5, 85.00, 60.00, 100, 'btl'),
        ('8914', 'Mineral Water 500ml', 5, 20.00, 12.00, 200, 'btl'),
        ('8915', 'Orange Juice 1L', 5, 95.00, 65.00, 48, 'pcs'),
        ('8916', 'Chippy BBQ 110g', 6, 45.00, 28.00, 80, 'pcs'),
        ('8917', 'Nova Country Cheddar', 6, 42.00, 25.00, 75, 'pcs'),
        ('8918', 'Ice Cream Tub 1.5L', 7, 285.00, 180.00, 24, 'pcs'),
        ('8919', 'Frozen Peas 500g', 7, 95.00, 65.00, 30, 'pcs'),
        ('8920', 'Laundry Soap Bar', 8, 28.00, 15.00, 100, 'pcs')
      ON CONFLICT (barcode) DO NOTHING
    `;

    return NextResponse.json({ success: true, message: 'Database initialized successfully!' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to initialize database', details: String(error) }, { status: 500 });
  }
}
