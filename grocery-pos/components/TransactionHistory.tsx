'use client';

import { useState, useEffect } from 'react';
import { Search, ChevronDown, ChevronRight, RefreshCw, ClipboardList } from 'lucide-react';
import type { Transaction } from '@/lib/db';

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [txDetails, setTxDetails] = useState<Record<number, Transaction>>({});
  const [date, setDate] = useState('');

  const fetchTransactions = async () => {
    setLoading(true);
    const params = new URLSearchParams({ limit: '50' });
    if (date) params.set('date', date);
    const res = await fetch(`/api/transactions?${params}`);
    setTransactions(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchTransactions(); }, [date]);

  const toggleExpand = async (id: number) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!txDetails[id]) {
      const res = await fetch(`/api/transactions/${id}`);
      const data = await res.json();
      setTxDetails(prev => ({ ...prev, [id]: data }));
    }
  };

  const formatPHP = (n: number) => `₱${Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

  const totalRevenue = transactions.reduce((s, t) => s + Number(t.total), 0);

  const paymentColors: Record<string, string> = {
    cash: 'var(--green)', card: 'var(--blue)', gcash: 'var(--purple)',
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Toolbar */}
      <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
        <input type="date" value={date} onChange={e => setDate(e.target.value)}
          style={{ padding: '7px 12px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 13, fontFamily: 'var(--font-display)', outline: 'none', cursor: 'pointer' }} />
        {date && (
          <button onClick={() => setDate('')} style={{ padding: '7px 12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12, fontFamily: 'var(--font-display)' }}>
            Clear Date
          </button>
        )}
        <button onClick={fetchTransactions} style={{ padding: '7px 12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontFamily: 'var(--font-display)' }}>
          <RefreshCw size={12} /> Refresh
        </button>

        {transactions.length > 0 && (
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 20 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Transactions</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 16 }}>{transactions.length}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Total Revenue</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 16, color: 'var(--green)' }}>{formatPHP(totalRevenue)}</div>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, color: 'var(--text-muted)', gap: 10 }}>
            <RefreshCw size={18} style={{ animation: 'spin 1s linear infinite' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            Loading transactions...
          </div>
        ) : transactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
            <ClipboardList size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <p style={{ fontSize: 14 }}>No transactions found</p>
            <p style={{ fontSize: 12, marginTop: 4 }}>{date ? 'Try a different date' : 'Complete a sale to see it here'}</p>
          </div>
        ) : (
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ display: 'grid', gridTemplateColumns: '32px 1fr 120px 90px 90px 90px 80px', padding: '10px 14px', background: 'var(--surface2)', borderBottom: '1px solid var(--border)', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
              <div />
              <div>Transaction</div>
              <div>Date & Time</div>
              <div>Payment</div>
              <div>Subtotal</div>
              <div>Discount</div>
              <div>Total</div>
            </div>

            {transactions.map((tx, i) => (
              <div key={tx.id} className="animate-fadeIn">
                {/* Row */}
                <div
                  onClick={() => toggleExpand(tx.id)}
                  style={{
                    display: 'grid', gridTemplateColumns: '32px 1fr 120px 90px 90px 90px 80px',
                    padding: '10px 14px', cursor: 'pointer', transition: 'background 0.1s',
                    borderBottom: expanded === tx.id ? '1px solid var(--border)' : (i < transactions.length - 1 ? '1px solid var(--border-subtle)' : 'none'),
                    background: expanded === tx.id ? 'var(--surface2)' : 'transparent',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
                    {expanded === tx.id ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600 }}>{tx.transaction_number}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{tx.cashier_name}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
                    {new Date(tx.created_at).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, fontWeight: 600, background: `${paymentColors[tx.payment_method] || 'var(--green)'}22`, color: paymentColors[tx.payment_method] || 'var(--green)' }}>
                      {tx.payment_method?.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 13 }}>{formatPHP(tx.subtotal)}</div>
                  <div style={{ display: 'flex', alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 13, color: Number(tx.discount) > 0 ? 'var(--amber)' : 'var(--text-subtle)' }}>
                    {Number(tx.discount) > 0 ? `-${formatPHP(tx.discount)}` : '—'}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 800, color: 'var(--green)' }}>{formatPHP(tx.total)}</div>
                </div>

                {/* Expanded Items */}
                {expanded === tx.id && (
                  <div className="animate-fadeIn" style={{ padding: '12px 20px 12px 60px', borderBottom: i < transactions.length - 1 ? '1px solid var(--border-subtle)' : 'none', background: 'var(--bg)' }}>
                    {txDetails[tx.id]?.items ? (
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                        <thead>
                          <tr style={{ color: 'var(--text-muted)' }}>
                            <th style={{ textAlign: 'left', padding: '4px 8px', fontWeight: 600 }}>Product</th>
                            <th style={{ textAlign: 'right', padding: '4px 8px', fontWeight: 600 }}>Qty</th>
                            <th style={{ textAlign: 'right', padding: '4px 8px', fontWeight: 600 }}>Unit Price</th>
                            <th style={{ textAlign: 'right', padding: '4px 8px', fontWeight: 600 }}>Subtotal</th>
                          </tr>
                        </thead>
                        <tbody>
                          {txDetails[tx.id].items!.map((item, j) => (
                            <tr key={j} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                              <td style={{ padding: '6px 8px' }}>{item.product_name}</td>
                              <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{item.quantity}</td>
                              <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{formatPHP(item.unit_price)}</td>
                              <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{formatPHP(item.subtotal)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Loading items...</div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
