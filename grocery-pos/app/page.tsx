'use client';

import { useState } from 'react';
import POSTerminal from '@/components/POSTerminal';
import Inventory from '@/components/Inventory';
import Dashboard from '@/components/Dashboard';
import TransactionHistory from '@/components/TransactionHistory';
import { ShoppingCart, Package, LayoutDashboard, ClipboardList, Settings } from 'lucide-react';
import SetupModal from '@/components/SetupModal';

type Tab = 'pos' | 'inventory' | 'dashboard' | 'history';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<Tab>('pos');
  const [showSetup, setShowSetup] = useState(false);

  const tabs = [
    { id: 'pos' as Tab, label: 'POS Terminal', icon: ShoppingCart },
    { id: 'dashboard' as Tab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory' as Tab, label: 'Inventory', icon: Package },
    { id: 'history' as Tab, label: 'Transactions', icon: ClipboardList },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg)' }}>
      {/* Top Nav */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', height: '52px', background: 'var(--surface)',
        borderBottom: '1px solid var(--border)', flexShrink: 0, zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 30, height: 30, background: 'var(--green)', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, fontWeight: 800, color: '#0d1117',
          }}>F</div>
          <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: '-0.3px' }}>
            FreshMart <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>POS</span>
          </span>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 2 }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 14px', borderRadius: '6px 6px 0 0', border: 'none',
                  background: active ? 'var(--surface2)' : 'transparent',
                  color: active ? 'var(--text)' : 'var(--text-muted)',
                  cursor: 'pointer', fontSize: 13, fontWeight: active ? 600 : 400,
                  fontFamily: 'var(--font-display)',
                  transition: 'all 0.15s',
                  borderBottom: active ? '2px solid var(--green)' : '2px solid transparent',
                }}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={() => setShowSetup(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '5px 12px', borderRadius: 6, border: '1px solid var(--border)',
              background: 'transparent', color: 'var(--text-muted)',
              cursor: 'pointer', fontSize: 12, fontFamily: 'var(--font-display)',
            }}
          >
            <Settings size={13} /> Setup DB
          </button>
          <div style={{
            padding: '4px 10px', borderRadius: 6,
            background: 'var(--green-dim)', border: '1px solid var(--green)',
            color: 'var(--green)', fontSize: 12, fontWeight: 600,
          }}>
            ● LIVE
          </div>
        </div>
      </nav>

      {/* Content */}
      <main style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
        {activeTab === 'pos' && <POSTerminal />}
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'inventory' && <Inventory />}
        {activeTab === 'history' && <TransactionHistory />}
      </main>

      {showSetup && <SetupModal onClose={() => setShowSetup(false)} />}
    </div>
  );
}
