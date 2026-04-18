'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, Plus, Minus, Trash2, CreditCard, Banknote, ShoppingBag, ChevronRight, Tag } from 'lucide-react';
import type { Product, Category, CartItem } from '@/lib/db';
import ReceiptModal from './ReceiptModal';

export default function POSTerminal() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'gcash'>('cash');
  const [amountTendered, setAmountTendered] = useState('');
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<Record<string, unknown> | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const fetchProducts = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    else if (activeCategory) params.set('category', String(activeCategory));
    const res = await fetch(`/api/products?${params}`);
    const data = await res.json();
    setProducts(data);
    setLoading(false);
  }, [search, activeCategory]);

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(setCategories);
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchProducts, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetchProducts, search]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.product_id === product.id);
      if (existing) {
        return prev.map(i => i.product_id === product.id
          ? { ...i, quantity: i.quantity + 1 }
          : i
        );
      }
      return [...prev, {
        product_id: product.id,
        name: product.name,
        price: Number(product.price),
        quantity: 1,
        unit: product.unit,
        discount: 0,
      }];
    });
  };

  const updateQty = (id: number, qty: number) => {
    if (qty <= 0) {
      setCart(prev => prev.filter(i => i.product_id !== id));
    } else {
      setCart(prev => prev.map(i => i.product_id === id ? { ...i, quantity: qty } : i));
    }
  };

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity - i.discount, 0);
  const total = Math.max(0, subtotal - discount);
  const change = parseFloat(amountTendered || '0') - total;

  const processCheckout = async () => {
    if (cart.length === 0) return;
    setProcessing(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(i => ({
            product_id: i.product_id,
            product_name: i.name,
            quantity: i.quantity,
            unit_price: i.price,
            discount: i.discount,
          })),
          payment_method: paymentMethod,
          amount_tendered: parseFloat(amountTendered || String(total)),
          discount,
          cashier_name: 'Cashier 1',
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReceipt({ ...data, items: cart, change: Math.max(0, change) });
        setCart([]);
        setDiscount(0);
        setAmountTendered('');
        fetchProducts();
      }
    } finally {
      setProcessing(false);
    }
  };

  const formatPHP = (n: number) => `₱${Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Left: Product Grid */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRight: '1px solid var(--border)' }}>
        {/* Search + Categories */}
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--surface)', flexShrink: 0 }}>
          <div style={{ position: 'relative', marginBottom: 10 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              ref={searchRef}
              value={search}
              onChange={e => { setSearch(e.target.value); setActiveCategory(null); }}
              placeholder="Search product or scan barcode..."
              style={{
                width: '100%', padding: '8px 36px', background: 'var(--surface2)',
                border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)',
                fontSize: 13, fontFamily: 'var(--font-display)', outline: 'none',
              }}
            />
            {search && (
              <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={14} />
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
            <button
              onClick={() => { setActiveCategory(null); setSearch(''); }}
              style={{
                flexShrink: 0, padding: '4px 12px', borderRadius: 20,
                border: '1px solid', fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font-display)',
                borderColor: !activeCategory ? 'var(--green)' : 'var(--border)',
                background: !activeCategory ? 'var(--green-dim)' : 'transparent',
                color: !activeCategory ? 'var(--green)' : 'var(--text-muted)',
              }}
            >All</button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => { setActiveCategory(cat.id); setSearch(''); }}
                style={{
                  flexShrink: 0, padding: '4px 12px', borderRadius: 20,
                  border: '1px solid', fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font-display)',
                  borderColor: activeCategory === cat.id ? cat.color : 'var(--border)',
                  background: activeCategory === cat.id ? `${cat.color}22` : 'transparent',
                  color: activeCategory === cat.id ? cat.color : 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                }}
              >
                {cat.icon} {cat.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Products */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} style={{ height: 90, background: 'var(--surface)', borderRadius: 8, animation: 'pulse 1.5s infinite' }} />
              ))}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))', gap: 8 }}>
              {products.map(product => {
                const inCart = cart.find(i => i.product_id === product.id);
                const outOfStock = product.stock <= 0;
                return (
                  <button
                    key={product.id}
                    onClick={() => !outOfStock && addToCart(product)}
                    disabled={outOfStock}
                    className="animate-fadeIn"
                    style={{
                      padding: '10px', borderRadius: 8, border: '1px solid',
                      borderColor: inCart ? 'var(--green)' : 'var(--border)',
                      background: inCart ? 'var(--green-dim)' : 'var(--surface)',
                      cursor: outOfStock ? 'not-allowed' : 'pointer', textAlign: 'left',
                      opacity: outOfStock ? 0.4 : 1, transition: 'all 0.15s',
                      fontFamily: 'var(--font-display)',
                    }}
                  >
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                      {product.category_name || 'Uncategorized'}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', lineHeight: 1.3, marginBottom: 6 }}>
                      {product.name}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: inCart ? 'var(--green)' : 'var(--text)', fontFamily: 'var(--font-mono)' }}>
                        {formatPHP(product.price)}
                      </span>
                      <span style={{ fontSize: 10, color: product.stock <= product.low_stock_threshold ? 'var(--amber)' : 'var(--text-muted)' }}>
                        {product.stock} {product.unit}
                      </span>
                    </div>
                    {inCart && (
                      <div style={{ marginTop: 4, padding: '2px 6px', background: 'var(--green)', borderRadius: 4, fontSize: 10, color: '#0d1117', fontWeight: 700, display: 'inline-block' }}>
                        ×{inCart.quantity} in cart
                      </div>
                    )}
                  </button>
                );
              })}
              {products.length === 0 && (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  No products found
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart */}
      <div style={{ width: 340, display: 'flex', flexDirection: 'column', background: 'var(--surface)', overflow: 'hidden' }}>
        {/* Cart Header */}
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShoppingBag size={16} style={{ color: 'var(--green)' }} />
            <span style={{ fontWeight: 700, fontSize: 14 }}>Current Order</span>
          </div>
          {cart.length > 0 && (
            <button onClick={() => setCart([])} style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Trash2 size={12} /> Clear
            </button>
          )}
        </div>

        {/* Cart Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <ShoppingBag size={32} style={{ opacity: 0.3, marginBottom: 8, margin: '0 auto 8px' }} />
              <p style={{ fontSize: 13 }}>Cart is empty</p>
              <p style={{ fontSize: 11, marginTop: 4 }}>Click products to add them</p>
            </div>
          ) : (
            cart.map((item, i) => (
              <div key={item.product_id} className="animate-fadeIn" style={{
                padding: '8px 10px', borderRadius: 8, background: 'var(--surface2)',
                marginBottom: 6, border: '1px solid var(--border-subtle)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, flex: 1, lineHeight: 1.3 }}>{item.name}</span>
                  <button onClick={() => updateQty(item.product_id, 0)} style={{ background: 'none', border: 'none', color: 'var(--text-subtle)', cursor: 'pointer', marginLeft: 6 }}>
                    <X size={12} />
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button onClick={() => updateQty(item.product_id, item.quantity - 1)}
                      style={{ width: 22, height: 22, borderRadius: 4, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Minus size={10} />
                    </button>
                    <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-mono)', minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                    <button onClick={() => updateQty(item.product_id, item.quantity + 1)}
                      style={{ width: 22, height: 22, borderRadius: 4, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Plus size={10} />
                    </button>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--green)' }}>
                    {formatPHP(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals & Payment */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '12px 14px', flexShrink: 0 }}>
          {/* Subtotal */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Subtotal ({cart.length} items)</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{formatPHP(subtotal)}</span>
          </div>

          {/* Discount */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Tag size={11} style={{ color: 'var(--text-muted)' }} />
              <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Discount</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>₱</span>
              <input
                type="number"
                min="0"
                value={discount || ''}
                onChange={e => setDiscount(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                style={{
                  width: 70, padding: '3px 6px', background: 'var(--surface)',
                  border: '1px solid var(--border)', borderRadius: 4, color: 'var(--amber)',
                  fontSize: 12, fontFamily: 'var(--font-mono)', textAlign: 'right', outline: 'none',
                }}
              />
            </div>
          </div>

          {/* Total */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, padding: '8px 10px', background: 'var(--surface2)', borderRadius: 8, border: '1px solid var(--border)' }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>TOTAL</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 800, color: 'var(--green)' }}>{formatPHP(total)}</span>
          </div>

          {/* Payment Method */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            {(['cash', 'card', 'gcash'] as const).map(method => (
              <button
                key={method}
                onClick={() => setPaymentMethod(method)}
                style={{
                  flex: 1, padding: '6px', borderRadius: 6, border: '1px solid',
                  fontSize: 11, cursor: 'pointer', fontFamily: 'var(--font-display)', fontWeight: 600,
                  borderColor: paymentMethod === method ? 'var(--blue)' : 'var(--border)',
                  background: paymentMethod === method ? 'var(--blue-dim)' : 'transparent',
                  color: paymentMethod === method ? 'var(--blue)' : 'var(--text-muted)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                }}
              >
                {method === 'cash' ? <Banknote size={11} /> : <CreditCard size={11} />}
                {method.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Amount Tendered (cash only) */}
          {paymentMethod === 'cash' && (
            <div style={{ marginBottom: 10 }}>
              <input
                type="number"
                value={amountTendered}
                onChange={e => setAmountTendered(e.target.value)}
                placeholder="Amount tendered..."
                style={{
                  width: '100%', padding: '8px 12px', background: 'var(--surface)',
                  border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)',
                  fontSize: 14, fontFamily: 'var(--font-mono)', outline: 'none',
                }}
              />
              {parseFloat(amountTendered) >= total && total > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, padding: '6px 10px', background: 'var(--green-dim)', borderRadius: 6 }}>
                  <span style={{ color: 'var(--green)', fontSize: 12 }}>Change</span>
                  <span style={{ color: 'var(--green)', fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{formatPHP(change)}</span>
                </div>
              )}
            </div>
          )}

          {/* Quick amounts */}
          {paymentMethod === 'cash' && total > 0 && (
            <div style={{ display: 'flex', gap: 4, marginBottom: 10 }}>
              {[20, 50, 100, 500, 1000].filter(a => a >= total).slice(0, 4).map(a => (
                <button key={a} onClick={() => setAmountTendered(String(a))}
                  style={{ flex: 1, padding: '4px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 4, color: 'var(--text-muted)', fontSize: 11, cursor: 'pointer', fontFamily: 'var(--font-mono)' }}>
                  {a}
                </button>
              ))}
            </div>
          )}

          {/* Checkout Button */}
          <button
            onClick={processCheckout}
            disabled={cart.length === 0 || processing}
            style={{
              width: '100%', padding: '12px', borderRadius: 8, border: 'none',
              background: cart.length === 0 ? 'var(--surface2)' : 'var(--green)',
              color: cart.length === 0 ? 'var(--text-subtle)' : '#0d1117',
              fontSize: 14, fontWeight: 800, cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
              fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              transition: 'all 0.15s', letterSpacing: '0.3px',
            }}
          >
            {processing ? 'Processing...' : (
              <>
                <ChevronRight size={16} />
                Checkout {cart.length > 0 && `· ${cart.length} items`}
              </>
            )}
          </button>
        </div>
      </div>

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
