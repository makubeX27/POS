'use client';

import { X, Printer, CheckCircle } from 'lucide-react';

interface ReceiptModalProps {
  receipt: Record<string, unknown>;
  onClose: () => void;
}

export default function ReceiptModal({ receipt, onClose }: ReceiptModalProps) {
  const formatPHP = (n: number) => `₱${Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
  const items = receipt.items as Array<{ name: string; quantity: number; price: number; discount: number }>;

  const handlePrint = () => window.print();

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }} onClick={onClose}>
      <div className="animate-fadeIn" onClick={e => e.stopPropagation()} style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 12, width: 360, maxHeight: '90vh', overflow: 'auto',
        padding: 24,
      }}>
        {/* Success */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <CheckCircle size={40} style={{ color: 'var(--green)', margin: '0 auto 8px' }} />
          <div style={{ fontWeight: 800, fontSize: 18 }}>Payment Complete!</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>
            {receipt.transaction_number as string}
          </div>
        </div>

        {/* Store Header */}
        <div style={{ textAlign: 'center', padding: '12px 0', borderTop: '1px dashed var(--border)', borderBottom: '1px dashed var(--border)', marginBottom: 16 }}>
          <div style={{ fontWeight: 800, fontSize: 16 }}>🛒 FreshMart</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>123 Market Street, Cebu City</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {new Date().toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}
          </div>
        </div>

        {/* Items */}
        <div style={{ marginBottom: 16 }}>
          {items?.map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12 }}>
              <div>
                <div style={{ fontWeight: 600 }}>{item.name}</div>
                <div style={{ color: 'var(--text-muted)' }}>{item.quantity} × {formatPHP(item.price)}</div>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                {formatPHP(item.price * item.quantity - (item.discount || 0))}
              </div>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div style={{ borderTop: '1px dashed var(--border)', paddingTop: 12, marginBottom: 16 }}>
          {Number(receipt.discount) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
              <span style={{ color: 'var(--text-muted)' }}>Discount</span>
              <span style={{ color: 'var(--amber)', fontFamily: 'var(--font-mono)' }}>-{formatPHP(Number(receipt.discount))}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 16, marginBottom: 8 }}>
            <span>TOTAL</span>
            <span style={{ color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>{formatPHP(Number(receipt.total))}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' }}>
            <span>Payment ({String(receipt.payment_method).toUpperCase()})</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{formatPHP(Number(receipt.amount_tendered))}</span>
          </div>
          {Number(receipt.change) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 4 }}>
              <span style={{ color: 'var(--text-muted)' }}>Change</span>
              <span style={{ color: 'var(--green)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{formatPHP(Number(receipt.change))}</span>
            </div>
          )}
        </div>

        <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', marginBottom: 16 }}>
          Thank you for shopping at FreshMart! 🛒
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={handlePrint} style={{
            flex: 1, padding: '10px', borderRadius: 8, border: '1px solid var(--border)',
            background: 'transparent', color: 'var(--text)', cursor: 'pointer',
            fontSize: 13, fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}>
            <Printer size={14} /> Print
          </button>
          <button onClick={onClose} style={{
            flex: 1, padding: '10px', borderRadius: 8, border: 'none',
            background: 'var(--green)', color: '#0d1117',
            cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}>
            <X size={14} /> New Order
          </button>
        </div>
      </div>
    </div>
  );
}
