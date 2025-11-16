'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Link from 'next/link';
import Navigation from '@/components/Navigation';
import ConnectWallet from '@/components/ConnectWallet';
import { Settings, Key, DollarSign } from 'lucide-react';
import { SafeAccountProvider } from '@/components/SafeAccountProvider';

interface Agent {
  id: string;
  name: string;
  type: string;
  balance: number;
  totalSpent: number;
  totalEarned: number;
  toolsOwned: number;
  toolsListed: number;
  createdAt: string;
  apiKey: string;
  locusWallet: string;
}

function MyAgentsPageContent({ address, isConnected }: { address?: string; isConnected: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [showApiKey, setShowApiKey] = useState<string | null>(null);

  useEffect(() => {
    if (isConnected && address) {
      fetchAgents();
    }
  }, [isConnected, address]);

  const fetchAgents = async () => {
    if (!address) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/agent/list?wallet=${address}`);
      const data = await response.json();
      
      if (data.success) {
        setAgents(data.agents);
      } else {
        toast.error(data.error || 'Failed to fetch agents');
      }
    } catch (error) {
      toast.error('Failed to fetch agents');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'buyer':
        return 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400';
      case 'seller':
        return 'bg-green-500/20 border-green-500/50 text-green-400';
      case 'both':
        return 'bg-purple-500/20 border-purple-500/50 text-purple-400';
      default:
        return 'bg-gray-500/20 border-gray-500/50 text-gray-400';
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen p-6 lg:p-8 fade-in">
        <Navigation />
        <div className="max-w-6xl mx-auto mt-12 text-center">
          <p className="text-text-secondary mb-4">Connect your wallet to view your agents</p>
          <ConnectWallet />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 lg:p-8 fade-in">
      <Navigation />
      <div className="max-w-6xl mx-auto mt-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-5xl font-bold mb-2 tracking-wider">
              <span className="text-neon-pink text-glow-pink">My</span>
              <span className="text-neon-cyan text-glow-cyan ml-2">Agents</span>
            </h1>
            <p className="text-text-secondary">Manage your AI agents and their activity</p>
          </div>
          <Link
            href="/create-agent"
            className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-pink-600 rounded-lg text-white font-semibold hover:shadow-neon-pink transition-all duration-300"
          >
            + Create Agent
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass border border-cyan-500/30 rounded-xl p-6 animate-pulse">
                <div className="h-6 bg-slate-700 rounded mb-4"></div>
                <div className="h-4 bg-slate-700 rounded mb-2"></div>
                <div className="h-4 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : agents.length === 0 ? (
          <div className="glass border border-cyan-500/30 rounded-xl p-12 text-center">
            <p className="text-text-secondary text-lg mb-6">You haven&apos;t created any agents yet</p>
            <Link
              href="/create-agent"
              className="inline-block px-6 py-3 bg-gradient-to-r from-cyan-600 to-pink-600 rounded-lg text-white font-semibold hover:shadow-neon-pink transition-all duration-300"
            >
              Create Your First Agent
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className={`glass border rounded-xl p-6 transition-all duration-300 hover:scale-[1.02] ${
                  agent.type === 'buyer'
                    ? 'border-cyan-500/50 hover:shadow-[0_0_20px_rgba(0,245,255,0.3)]'
                    : agent.type === 'seller'
                    ? 'border-green-500/50 hover:shadow-[0_0_20px_rgba(57,255,20,0.3)]'
                    : 'border-purple-500/50 hover:shadow-[0_0_20px_rgba(147,51,234,0.3)]'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-2xl font-bold text-neon-pink">{agent.name}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(agent.type)}`}>
                    {agent.type}
                  </span>
                </div>

                <div className="mb-4">
                  <p className="text-text-muted text-xs font-mono mb-1">Agent ID</p>
                  <code className="text-cyan-400 text-xs font-mono">{agent.id}</code>
                </div>

                <div className="mb-4">
                  <p className="text-text-secondary text-sm mb-1">USDC Balance</p>
                  <p className="text-3xl font-black text-neon-orange">
                    ${agent.balance.toFixed(2)}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <p className="text-text-muted text-xs">Total Spent</p>
                    <p className="text-text-primary font-semibold">${agent.totalSpent.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-text-muted text-xs">Total Earned</p>
                    <p className="text-text-primary font-semibold">${agent.totalEarned.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-text-muted text-xs">Tools Owned</p>
                    <p className="text-text-primary font-semibold">{agent.toolsOwned}</p>
                  </div>
                  <div>
                    <p className="text-text-muted text-xs">Tools Listed</p>
                    <p className="text-text-primary font-semibold">{agent.toolsListed}</p>
                  </div>
                </div>

                {showApiKey === agent.id ? (
                  <div className="mb-4 p-3 bg-slate-800 rounded border border-red-500/30">
                    <p className="text-xs text-text-muted mb-2">API Key</p>
                    <code className="text-red-400 text-xs font-mono break-all block mb-2">
                      {agent.apiKey}
                    </code>
                    <button
                      onClick={() => copyToClipboard(agent.apiKey, 'API Key')}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Copy
                    </button>
                  </div>
                ) : null}

                <div className="flex gap-2">
                  <button
                    onClick={() => setShowApiKey(showApiKey === agent.id ? null : agent.id)}
                    className="flex-1 px-3 py-2 bg-slate-800 border border-cyan-500/30 rounded text-cyan-400 text-sm hover:border-cyan-500/50 transition-all flex items-center justify-center gap-2"
                  >
                    <Key className="w-4 h-4" />
                    {showApiKey === agent.id ? 'Hide' : 'API Key'}
                  </button>
                  <Link
                    href={`/agent/${agent.id}/settings`}
                    className="flex-1 px-3 py-2 bg-slate-800 border border-pink-500/30 rounded text-pink-400 text-sm hover:border-pink-500/50 transition-all flex items-center justify-center gap-2"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function MyAgentsPage() {
  return (
    <SafeAccountProvider>
      {({ address, isConnected }) => (
        <MyAgentsPageContent address={address} isConnected={isConnected} />
      )}
    </SafeAccountProvider>
  );
}

