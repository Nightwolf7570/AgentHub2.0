'use client';

import { useWagmiContext } from '@/lib/wallet-provider';
import { ReactNode, useState, useEffect } from 'react';

// Component that conditionally uses wagmi hooks or simple wallet
export function SafeAccountProvider({ children }: { children: (account: { address?: string; isConnected: boolean }) => ReactNode }) {
  const wagmiAvailable = useWagmiContext();
  const [simpleWallet, setSimpleWallet] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Check for simple wallet in localStorage
  useEffect(() => {
    setMounted(true);
    
    const checkWallet = () => {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('agenthub_wallet_address');
        setSimpleWallet((current) => {
          if (stored && stored !== current) {
            console.log('🔗 Wallet detected in SafeAccountProvider:', stored.substring(0, 10) + '...');
            return stored;
          } else if (!stored && current) {
            console.log('🔌 Wallet disconnected in SafeAccountProvider');
            return null;
          }
          return current;
        });
      }
    };
    
    // Check immediately
    checkWallet();
    
    // Listen for storage changes (when wallet is connected/disconnected)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'agenthub_wallet_address') {
        checkWallet();
      }
    };
    
    // Listen for custom storage events (same-tab changes)
    const handleCustomStorage = () => {
      checkWallet();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('agenthub_wallet_changed', handleCustomStorage);
    
    // Also poll periodically in case storage event doesn't fire (same-origin)
    const interval = setInterval(checkWallet, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('agenthub_wallet_changed', handleCustomStorage);
      clearInterval(interval);
    };
  }, []);

  // Prevent hydration mismatch
  if (!mounted) {
    return <>{children({ address: undefined, isConnected: false })}</>;
  }

  // If simple wallet is available, use it (prioritize simple wallet over wagmi)
  if (simpleWallet) {
    console.log('✅ Using simple wallet in SafeAccountProvider:', simpleWallet.substring(0, 10) + '...');
    return <>{children({ address: simpleWallet, isConnected: true })}</>;
  }

  // If wagmi not available, render with default values
  if (!wagmiAvailable) {
    return <>{children({ address: undefined, isConnected: false })}</>;
  }

  // Only render AccountHookWrapper when provider is available
  // This ensures useAccount is only called when WagmiProvider exists
  return <AccountHookWrapper>{children}</AccountHookWrapper>;
}

// Separate component that uses the hook
// This is ONLY rendered when WagmiProvider is available, so the hook is safe
function AccountHookWrapper({ children }: { children: (account: { address?: string; isConnected: boolean }) => ReactNode }) {
  try {
    // Use dynamic import to avoid SSR issues
    const { useAccount } = require('wagmi');
    const account = useAccount();
    return <>{children({ address: account.address, isConnected: account.isConnected })}</>;
  } catch (error) {
    // Fallback if wagmi is not available
    console.warn('Wagmi not available, using fallback');
    return <>{children({ address: undefined, isConnected: false })}</>;
  }
}
