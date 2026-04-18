'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, X, Save, RefreshCw, AlertTriangle, Package } from 'lucide-react';
import type { Product, Category } from '@/lib/db';

const emptyForm = {
  id: 0, barcode: '', name: '', category_id: 0, price: '', cost: '',
  stock: '', low_stock_threshold: '10', unit: 'pcs', is_active: true,
};

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'stock' | 'price'>('name');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    else if (filterCat) params.set('category', String(filterCat));
    const [prodRes, catRes] = await Promise.all([
      fetch(`/api/products?${params}`),
      fetch('/api/categories'),
    ]);
    setProducts(await prodRes.json());
    setCategories(await catRes.json());
    setLoading(false);
  }, [search, filterCat]);

  useEffect(() => {
    const t = setTimeout(fetchAll, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetchAll, search]);

  const openNew = () => { setForm(emptyForm); setShowModal(true); };
  const openEdit = (p: Product) => {
    setForm({
      id: p.id, barcode: p.barcode || '', name: p.name,
      category_id: p.category_id, price: String(p.price), cost: String(p.cost),
      stock: String(p.stock), low_stock_threshold: String(p.low_stock_threshold),
      unit: p.unit, is_active: p.is_active,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price) return;
    setSaving(true);
    const body = {
      ...form, price: parseFloat(form.price), cost: parseFloat(form.cost || '0'),
      stock: parseInt(form.stock || '0'), low_stock_threshold: parseInt(form.low_stock_threshold),
      category_id: form.category_id || null,
    };
    const method = form.id ? 'PUT' : 'POST';
    const url = form.id ? `/api/products/${form.id}` : '/api/products';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    setShowModal(false);
    setSaving(false);
    fetchAll();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Deactivate this product?')) return;
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    fetchAll();
  };

  const formatPHP = (n: number) => `₱${Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

  const sorted = [...products].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'stock') return a.stock - b.stock;
    if (sortBy === 'price') return b.price - a.price;
    return 0;
  });

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Toolbar */}
      <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
            style={{ width: '100%', padding: '7px 30px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 13, fontFamily: 'var(--font-display)', outline: 'none' }} />
          {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={12} /></button>}
        </div>

        <select value={filterCat || ''} onChange={e => setFilterCat(e.target.value ? parseInt(e.target.value) : null)}
          style={{ padding: '7px 10px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 13, fontFamily: 'var(--font-display)', outline: 'none', cursor: 'pointer' }}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </select>

        <select value={sortBy} onChange={e => setSortBy(e.target.value as 'name' | 'stock' | 'price')}
          style={{ padding: '7px 10px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 13, fontFamily: 'var(--font-display)', outline: 'none', cursor: 'pointer' }}>
          <option value="name">Sort: Name</option>
          <option value="stock">Sort: Stock ↑</option>
          <option value="price">Sort: Price ↓</option>
        </select>

        <button onClick={fetchAll} style={{ padding: '7px 12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontFamily: 'var(--font-display)' }}>
          <RefreshCw size={12} /> Refresh
        </button>

        <button onClick={openNew} style={{ padding: '7px 16px', background: 'var(--green)', border: 'none', borderRadius: 8, color: '#0d1117', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)' }}>
          <Plus size={14} /> Add Product
        </button>
      </div>

      {/* Table */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 90px 80px 80px 80px 100px', gap: 0, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
          {/* Header */}
          {['Product', 'Category', 'Price', 'Cost', 'Stock', 'Threshold', 'Actions'].map(h => (
            <div key={h} style={{ padding: '10px 14px', background: 'var(--surface2)', borderBottom: '1px solid var(--border)', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
              {h}
            </div>
          ))}

          {loading ? (
            <div style={{ gridColumn: '1/-1', padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
              <RefreshCw size={20} style={{ margin: '0 auto 8px', animation: 'spin 1s linear infinite' }} />
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              Loading...
            </div>
          ) : sorted.length === 0 ? (
            <div style={{ gridColumn: '1/-1', padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
              <Package size={28} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
              No products found
            </div>
          ) : (
            sorted.map((product, i) => {
              const lowStock = product.stock <= product.low_stock_threshold;
              const outOfStock = product.stock <= 0;
              return (
                <>
                  <div key={`n${product.id}`} style={{ padding: '10px 14px', borderBottom: i < sorted.length - 1 ? '1px solid var(--border-subtle)' : 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{product.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {product.barcode || '—'} · {product.unit}
                      </div>
                    </div>
                  </div>
                  <div key={`c${product.id}`} style={{ padding: '10px 14px', borderBottom: i < sorted.length - 1 ? '1px solid var(--border-subtle)' : 'none', display: 'flex', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 12, background: `${(product as Product & { category_color?: string }).category_color || '#6366f1'}22`, color: (product as Product & { category_color?: string }).category_color || '#6366f1', fontWeight: 600 }}>
                      {(product as Product & { category_name?: string }).category_name || '—'}
                    </span>
                  </div>
                  <div key={`p${product.id}`} style={{ padding: '10px 14px', borderBottom: i < sorted.length - 1 ? '1px solid var(--border-subtle)' : 'none', display: 'flex', alignItems: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--green)' }}>{formatPHP(product.price)}</span>
                  </div>
                  <div key={`co${product.id}`} style={{ padding: '10px 14px', borderBottom: i < sorted.length - 1 ? '1px solid var(--border-subtle)' : 'none', display: 'flex', alignItems: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>{formatPHP(product.cost)}</span>
                  </div>
                  <div key={`s${product.id}`} style={{ padding: '10px 14px', borderBottom: i < sorted.length - 1 ? '1px solid var(--border-subtle)' : 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                    {(outOfStock || lowStock) && <AlertTriangle size={11} style={{ color: outOfStock ? 'var(--red)' : 'var(--amber)', flexShrink: 0 }} />}
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: outOfStock ? 'var(--red)' : lowStock ? 'var(--amber)' : 'var(--text)' }}>
                      {product.stock}
                    </span>
                  </div>
                  <div key={`t${product.id}`} style={{ padding: '10px 14px', borderBottom: i < sorted.length - 1 ? '1px solid var(--border-subtle)' : 'none', display: 'flex', alignItems: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>{product.low_stock_threshold}</span>
                  </div>
                  <div key={`a${product.id}`} style={{ padding: '10px 14px', borderBottom: i < sorted.length - 1 ? '1px solid var(--border-subtle)' : 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button onClick={() => openEdit(product)} style={{ padding: '4px 8px', background: 'var(--blue-dim)', border: '1px solid var(--blue)', borderRadius: 5, color: 'var(--blue)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}>
                      <Pencil size={10} /> Edit
                    </button>
                    <button onClick={() => handleDelete(product.id)} style={{ padding: '4px 8px', background: 'var(--red-dim)', border: '1px solid var(--red)', borderRadius: 5, color: 'var(--red)', cursor: 'pointer', display: 'flex', alignItems: 'center', fontSize: 11 }}>
                      <Trash2 size={10} />
                    </button>
                  </div>
                </>
              );
            })
          )}
        </div>
        <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
          {sorted.length} product{sorted.length !== 1 ? 's' : ''} shown
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setShowModal(false)}>
          <div className="animate-fadeIn" onClick={e => e.stopPropagation()} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, width: 480, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontWeight: 800, fontSize: 16 }}>{form.id ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={18} /></button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                { label: 'Product Name *', key: 'name', span: true, placeholder: 'e.g. Fresh Milk 1L' },
                { label: 'Barcode', key: 'barcode', placeholder: 'e.g. 8901234567890' },
                { label: 'Unit', key: 'unit', placeholder: 'pcs, kg, btl...' },
                { label: 'Selling Price (₱) *', key: 'price', type: 'number', placeholder: '0.00' },
                { label: 'Cost Price (₱)', key: 'cost', type: 'number', placeholder: '0.00' },
                { label: 'Stock Quantity', key: 'stock', type: 'number', placeholder: '0' },
                { label: 'Low Stock Alert', key: 'low_stock_threshold', type: 'number', placeholder: '10' },
              ].map(field => (
                <div key={field.key} style={{ gridColumn: field.span ? '1/-1' : 'auto' }}>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{field.label}</label>
                  <input
                    type={field.type || 'text'}
                    value={(form as Record<string, unknown>)[field.key] as string}
                    onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    style={{ width: '100%', padding: '8px 12px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 13, fontFamily: 'var(--font-display)', outline: 'none' }}
                  />
                </div>
              ))}

              <div style={{ gridColumn: '1/-1' }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Category</label>
                <select value={form.category_id || ''} onChange={e => setForm(prev => ({ ...prev, category_id: parseInt(e.target.value) || 0 }))}
                  style={{ width: '100%', padding: '8px 12px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 13, fontFamily: 'var(--font-display)', outline: 'none', cursor: 'pointer' }}>
                  <option value="">-- Select Category --</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font-display)' }}>
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving || !form.name || !form.price} style={{ flex: 2, padding: '10px', background: 'var(--green)', border: 'none', borderRadius: 8, color: '#0d1117', cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Save size={14} /> {saving ? 'Saving...' : (form.id ? 'Save Changes' : 'Add Product')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
