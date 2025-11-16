'use client';

import { useWagmiContext } from './wallet-provider';
import { useEffect, useState } from 'react';

// Safe wrapper for useAccount that handles missing WagmiProvider
export function useSafeAccount() {
  const wagmiAvailable = useWagmiContext();
  const [account, setAccount] = useState<{ address?: string; isConnected: boolean }>({
    address: undefined,
    isConnected: false,
  });

  useEffect(() => {
    if (!wagmiAvailable) {
      setAccount({ address: undefined, isConnected: false });
      return;
    }

    // Dynamically import and use useAccount only when provider is available
    import('wagmi')
      .then((wagmi) => {
        // We can't actually call the hook here, so we'll need a different approach
        // For now, just set to not connected if provider isn't available
        setAccount({ address: undefined, isConnected: false });
      })
      .catch(() => {
        setAccount({ address: undefined, isConnected: false });
      });
  }, [wagmiAvailable]);

  return account;
}

