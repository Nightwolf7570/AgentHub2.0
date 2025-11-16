'use client';

import '@rainbow-me/rainbowkit/styles.css';
import { getDefaultConfig, RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { base } from 'wagmi/chains';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http } from 'viem';
import { useEffect, useState, createContext, useContext } from 'react';

// Only create config if we have a valid project ID
const getConfig = () => {
  const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;
  
  if (!projectId || projectId === 'default-project-id') {
    console.warn('⚠️ WalletConnect Project ID not set. Wallet features will be disabled.');
    return null;
  }

  try {
    return getDefaultConfig({
      appName: 'AgentHub',
      projectId,
      chains: [base],
      transports: {
        [base.id]: http(process.env.NEXT_PUBLIC_BASE_RPC_URL || 'https://mainnet.base.org'),
      },
    });
  } catch (error) {
    console.error('Error creating wallet config:', error);
    return null;
  }
};

const config = getConfig();
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Create a context to track if WagmiProvider is available
const WagmiContext = createContext<boolean>(false);

export function useWagmiContext() {
  return useContext(WagmiContext);
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // If no config, provide context that WagmiProvider is NOT available
  if (!config) {
    return (
      <WagmiContext.Provider value={false}>
        {children}
      </WagmiContext.Provider>
    );
  }

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <WagmiContext.Provider value={false}>
        {children}
      </WagmiContext.Provider>
    );
  }

  // WagmiProvider IS available
  return (
    <WagmiContext.Provider value={true}>
      <WagmiProvider config={config}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitProvider>
            {children}
          </RainbowKitProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </WagmiContext.Provider>
  );
}

