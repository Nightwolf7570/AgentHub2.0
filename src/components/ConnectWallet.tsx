'use client';

import { useState, useEffect } from 'react';
import SimpleWalletSetup from './SimpleWalletSetup';

export default function ConnectWallet() {
  const [showSetup, setShowSetup] = useState(false);
  const [wallet, setWallet] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const addr = localStorage.getItem('agenthub_wallet_address');
      if (addr) setWallet(addr);
    }
  }, []);

  if (wallet) {
    return (
      <div className="flex items-center gap-3">
        <div className="glass px-4 py-2 rounded-lg border border-neon-cyan/50 text-neon-cyan">
          <div className="text-xs text-text-muted mb-1">Connected</div>
          <div className="text-sm font-mono">{wallet.slice(0, 6)}...{wallet.slice(-4)}</div>
        </div>
        <button
          type="button"
          onClick={() => {
            localStorage.removeItem('agenthub_wallet_address');
            localStorage.removeItem('agenthub_wallet_private_key');
            window.location.reload();
          }}
          className="glass px-3 py-2 rounded-lg border border-red-500/50 text-red-400 text-sm hover:border-red-500/80"
        >
          Disconnect
        </button>
      </div>
    );
  }

  if (showSetup) {
    return (
      <SimpleWalletSetup 
        onWalletConnected={(addr) => {
          setWallet(addr);
          setShowSetup(false);
          // Dispatch custom event to notify other components
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('agenthub_wallet_changed'));
          }
          setTimeout(() => window.location.reload(), 500);
        }} 
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setShowSetup(true)}
      className="glass px-4 py-2 rounded-lg border border-neon-cyan/50 hover:border-neon-cyan/80 text-neon-cyan font-semibold text-sm tracking-wide transition-all duration-300 hover:scale-105 hover:shadow-[0_0_15px_rgba(0,245,255,0.4)]"
    >
      Connect Wallet
    </button>
  );
}
