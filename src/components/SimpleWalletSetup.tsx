'use client';

import { useState, useEffect } from 'react';
import { privateKeyToAccount } from 'viem/accounts';
import { createWalletClient, http, formatEther } from 'viem';
import { base } from 'viem/chains';
import { toast } from 'sonner';

interface WalletSetupProps {
  onWalletConnected: (address: string, privateKey: string) => void;
}

export default function SimpleWalletSetup({ onWalletConnected }: WalletSetupProps) {
  const [showSetup, setShowSetup] = useState(false);
  const [privateKey, setPrivateKey] = useState('');
  const [mnemonic, setMnemonic] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [showPrivateKey, setShowPrivateKey] = useState(false);

  // Check if wallet is already stored
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('agenthub_wallet_address');
      if (stored) {
        setWalletAddress(stored);
      }
    }
  }, []);

  const generateNewWallet = async () => {
    try {
      setLoading(true);
      // Generate a new random private key
      const { generatePrivateKey } = await import('viem/accounts');
      const newPrivateKey = generatePrivateKey();
      const account = privateKeyToAccount(newPrivateKey as `0x${string}`);
      
      // Store securely (in production, use proper encryption)
      if (typeof window !== 'undefined') {
        localStorage.setItem('agenthub_wallet_private_key', newPrivateKey);
        localStorage.setItem('agenthub_wallet_address', account.address);
      }
      
      setWalletAddress(account.address);
      setPrivateKey(newPrivateKey);
      setShowPrivateKey(true);
      toast.success('New wallet generated! Save your private key securely.');
      onWalletConnected(account.address, newPrivateKey);
    } catch (error) {
      toast.error('Failed to generate wallet');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const connectWithPrivateKey = async () => {
    if (!privateKey.trim()) {
      toast.error('Please enter a private key');
      return;
    }

    try {
      setLoading(true);
      let key = privateKey.trim();
      
      // Ensure it starts with 0x
      if (!key.startsWith('0x')) {
        key = `0x${key}`;
      }

      // Validate private key format
      if (key.length !== 66) {
        throw new Error('Invalid private key format');
      }

      const account = privateKeyToAccount(key as `0x${string}`);
      
      // Store wallet
      if (typeof window !== 'undefined') {
        localStorage.setItem('agenthub_wallet_private_key', key);
        localStorage.setItem('agenthub_wallet_address', account.address);
      }
      
      setWalletAddress(account.address);
      toast.success('Wallet connected!');
      onWalletConnected(account.address, key);
    } catch (error) {
      toast.error('Invalid private key');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const disconnect = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('agenthub_wallet_private_key');
      localStorage.removeItem('agenthub_wallet_address');
    }
    setWalletAddress(null);
    setPrivateKey('');
    setShowPrivateKey(false);
    toast.success('Wallet disconnected');
  };

  // If wallet is already connected, show connected state
  if (walletAddress && !showSetup) {
    return (
      <div className="flex items-center gap-3">
        <div className="glass px-4 py-2 rounded-lg border border-neon-cyan/50 text-neon-cyan">
          <div className="text-xs text-text-muted mb-1">Connected Wallet</div>
          <div className="text-sm font-mono">
            {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
          </div>
        </div>
        <button
          onClick={disconnect}
          className="glass px-3 py-2 rounded-lg border border-red-500/50 text-red-400 text-sm hover:border-red-500/80 transition-all"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {!showSetup ? (
        <button
          onClick={() => setShowSetup(true)}
          className="glass px-4 py-2 rounded-lg border border-neon-cyan/50 hover:border-neon-cyan/80 text-neon-cyan font-semibold text-sm tracking-wide transition-all duration-300 hover:scale-105 hover:shadow-[0_0_15px_rgba(0,245,255,0.4)]"
        >
          Connect Wallet
        </button>
      ) : (
        <div className="glass border border-cyan-500/30 rounded-xl p-4 space-y-4 min-w-[400px]">
          <div className="flex items-center justify-between">
            <h3 className="text-neon-cyan font-semibold text-sm">Wallet Setup</h3>
            <button
              onClick={() => setShowSetup(false)}
              className="text-text-muted hover:text-text-primary text-sm"
            >
              ✕
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-text-secondary text-xs mb-2">
                Private Key (0x...)
              </label>
              <input
                type={showPrivateKey ? 'text' : 'password'}
                value={privateKey}
                onChange={(e) => setPrivateKey(e.target.value)}
                placeholder="0x..."
                className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-3 py-2 text-gray-200 text-sm font-mono focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition-all"
              />
              <button
                onClick={() => setShowPrivateKey(!showPrivateKey)}
                className="text-xs text-text-muted mt-1 hover:text-text-primary"
              >
                {showPrivateKey ? 'Hide' : 'Show'} key
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={connectWithPrivateKey}
                disabled={loading || !privateKey.trim()}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-600 to-pink-600 rounded-lg text-white font-semibold text-sm hover:shadow-neon-pink transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Connecting...' : 'Connect'}
              </button>
              <button
                onClick={generateNewWallet}
                disabled={loading}
                className="px-4 py-2 bg-slate-800 border border-cyan-500/30 rounded-lg text-cyan-400 font-semibold text-sm hover:border-cyan-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Generate New
              </button>
            </div>

            {showPrivateKey && privateKey && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                <p className="text-xs text-red-400 mb-2">
                  ⚠️ Save this private key securely! You won&apos;t be able to see it again.
                </p>
                <code className="text-xs text-red-300 font-mono break-all">
                  {privateKey}
                </code>
              </div>
            )}

            <p className="text-xs text-text-muted">
              Enter your private key or generate a new wallet. Your key is stored locally in your browser.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

