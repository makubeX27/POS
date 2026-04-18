'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, Package, AlertTriangle, ShoppingCart, RefreshCw } from 'lucide-react';

interface DashboardData {
  today: { revenue: number; transactions: number };
  totalProducts: number;
  lowStockCount: number;
  recentTransactions: Array<{ id: number; transaction_number: string; total: number; payment_method: string; created_at: string }>;
  weekSales: Array<{ date: string; revenue: number; count: number }>;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lowStockItems, setLowStockItems] = useState<Array<{ id: number; name: string; stock: number; low_stock_threshold: number; unit: string }>>([]);

  const fetchData = async () => {
    setLoading(true);
    const [statsRes, lowStockRes] = await Promise.all([
      fetch('/api/dashboard'),
      fetch('/api/products?lowStock=true'),
    ]);
    setData(await statsRes.json());
    setLowStockItems(await lowStockRes.json());
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const formatPHP = (n: number) => `₱${Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

  const maxRevenue = data?.weekSales?.reduce((m, d) => Math.max(m, d.revenue), 1) || 1;

  if (loading) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        <RefreshCw size={20} style={{ animation: 'spin 1s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontWeight: 800, fontSize: 22 }}>Dashboard</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>
              {new Date().toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <button onClick={fetchData} style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8,
            color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12, fontFamily: 'var(--font-display)',
          }}>
            <RefreshCw size={12} /> Refresh
          </button>
        </div>

        {/* Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
          {[
            { label: "Today's Revenue", value: formatPHP(data?.today.revenue || 0), icon: TrendingUp, color: 'var(--green)', bg: 'var(--green-dim)', sub: `${data?.today.transactions || 0} transactions` },
            { label: 'Total Products', value: String(data?.totalProducts || 0), icon: Package, color: 'var(--blue)', bg: 'var(--blue-dim)', sub: 'Active SKUs' },
            { label: 'Low Stock Alerts', value: String(data?.lowStockCount || 0), icon: AlertTriangle, color: 'var(--amber)', bg: 'var(--amber-dim)', sub: 'Need restocking' },
            { label: 'Avg Order Value', value: data?.today.transactions ? formatPHP((data.today.revenue || 0) / (data.today.transactions || 1)) : '₱0.00', icon: ShoppingCart, color: 'var(--purple)', bg: '#2d1f4a', sub: 'Today\'s average' },
          ].map((card, i) => (
            <div key={i} className="animate-fadeIn" style={{
              background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '18px 20px',
              animationDelay: `${i * 0.05}s`,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{card.label}</span>
                <div style={{ padding: 8, borderRadius: 8, background: card.bg }}>
                  <card.icon size={16} style={{ color: card.color }} />
                </div>
              </div>
              <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'var(--font-mono)', color: card.color, marginBottom: 4 }}>
                {card.value}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{card.sub}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {/* Weekly Sales Chart */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 20 }}>
            <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>Weekly Revenue</h3>
            {data?.weekSales && data.weekSales.length > 0 ? (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120 }}>
                {data.weekSales.map((day, i) => {
                  const height = Math.max(4, (day.revenue / maxRevenue) * 110);
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                      <div style={{ fontSize: 9, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {formatPHP(day.revenue).replace('₱', '').split('.')[0]}
                      </div>
                      <div style={{
                        width: '100%', height: `${height}px`, borderRadius: '4px 4px 0 0',
                        background: `linear-gradient(to top, var(--green), #86efac)`,
                        transition: 'height 0.5s ease',
                      }} />
                      <div style={{ fontSize: 9, color: 'var(--text-muted)' }}>
                        {new Date(day.date).toLocaleDateString('en-PH', { weekday: 'short' })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No sales data yet
              </div>
            )}
          </div>

          {/* Recent Transactions */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 20 }}>
            <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>Recent Transactions</h3>
            {data?.recentTransactions?.length ? (
              data.recentTransactions.map((tx, i) => (
                <div key={tx.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '8px 0', borderBottom: i < data.recentTransactions.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{tx.transaction_number}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {new Date(tx.created_at).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })} · {tx.payment_method.toUpperCase()}
                    </div>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--green)', fontSize: 13 }}>
                    {formatPHP(tx.total)}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)', fontSize: 13 }}>No transactions yet</div>
            )}
          </div>

          {/* Low Stock Alerts */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 20, gridColumn: '1 / -1' }}>
            <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={14} style={{ color: 'var(--amber)' }} /> Low Stock Alerts
            </h3>
            {lowStockItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 20, color: 'var(--green)', fontSize: 13 }}>
                ✅ All products are well-stocked!
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
                {lowStockItems.map(item => (
                  <div key={item.id} style={{
                    padding: '10px 12px', background: 'var(--amber-dim)',
                    border: '1px solid var(--amber)', borderRadius: 8,
                  }}>
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{item.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--amber)' }}>
                      {item.stock} {item.unit} remaining (threshold: {item.low_stock_threshold})
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
