'use client';

import { useState } from 'react';
import { X, Database, CheckCircle, AlertCircle, Loader } from 'lucide-react';

export default function SetupModal({ onClose }: { onClose: () => void }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const runSetup = async () => {
    setStatus('loading');
    try {
      const res = await fetch('/api/setup', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setStatus('success');
        setMessage(data.message || 'Database initialized successfully!');
      } else {
        setStatus('error');
        setMessage(data.error || 'Setup failed');
      }
    } catch (err) {
      setStatus('error');
      setMessage('Network error. Make sure POSTGRES_URL is set in Vercel.');
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={onClose}>
      <div className="animate-fadeIn" onClick={e => e.stopPropagation()} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, width: 440, padding: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Database size={20} style={{ color: 'var(--green)' }} />
            <h2 style={{ fontWeight: 800, fontSize: 17 }}>Database Setup</h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: 16, marginBottom: 20, fontSize: 13, lineHeight: 1.7 }}>
          <p style={{ fontWeight: 700, marginBottom: 8 }}>Before running setup:</p>
          <ol style={{ paddingLeft: 18, color: 'var(--text-muted)' }}>
            <li>Create a <strong style={{ color: 'var(--text)' }}>Vercel Postgres</strong> database in your Vercel project dashboard</li>
            <li>The environment variables (<code style={{ background: 'var(--bg)', padding: '1px 5px', borderRadius: 3, fontFamily: 'var(--font-mono)', fontSize: 11 }}>POSTGRES_URL</code> etc.) will be auto-injected</li>
            <li>Click <strong style={{ color: 'var(--green)' }}>Initialize Database</strong> below</li>
          </ol>
        </div>

        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20, padding: '10px 14px', background: 'var(--amber-dim)', border: '1px solid var(--amber)', borderRadius: 8 }}>
          ⚡ This will create all tables and seed with sample grocery products
        </div>

        {status === 'success' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'var(--green-dim)', border: '1px solid var(--green)', borderRadius: 8, marginBottom: 16, fontSize: 13, color: 'var(--green)' }}>
            <CheckCircle size={16} /> {message}
          </div>
        )}
        {status === 'error' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'var(--red-dim)', border: '1px solid var(--red)', borderRadius: 8, marginBottom: 16, fontSize: 13, color: 'var(--red)' }}>
            <AlertCircle size={16} /> {message}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '10px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font-display)' }}>
            {status === 'success' ? 'Close' : 'Cancel'}
          </button>
          {status !== 'success' && (
            <button onClick={runSetup} disabled={status === 'loading'} style={{ flex: 2, padding: '10px', background: 'var(--green)', border: 'none', borderRadius: 8, color: '#0d1117', cursor: status === 'loading' ? 'wait' : 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              {status === 'loading' ? <><Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> Initializing...</> : <><Database size={14} /> Initialize Database</>}
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
