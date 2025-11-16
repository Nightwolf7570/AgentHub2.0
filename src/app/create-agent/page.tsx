'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Link from 'next/link';
import ConnectWallet from '@/components/ConnectWallet';
import Navigation from '@/components/Navigation';
import { SafeAccountProvider } from '@/components/SafeAccountProvider';

function CreateAgentPageContent({ address, isConnected }: { address?: string; isConnected: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'both',
    initialDeposit: 0,
  });
  const [createdAgent, setCreatedAgent] = useState<{
    agentId: string;
    apiKey: string;
    locusWallet: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected || !address) {
      toast.error('Please connect your wallet first');
      return;
    }

    setLoading(true);
    try {
      console.log('Creating agent with data:', { ...formData, walletAddress: address });
      
      const response = await fetch('/api/agent/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          walletAddress: address,
        }),
      });

      const data = await response.json();
      console.log('Agent creation response:', { status: response.status, data });

      if (!response.ok) {
        console.error('Agent creation failed:', data);
        throw new Error(data.error || 'Failed to create agent');
      }

      setCreatedAgent(data);
      toast.success('Agent created successfully!');
    } catch (error) {
      console.error('Error creating agent:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create agent');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  if (createdAgent) {
    return (
      <div className="min-h-screen p-6 lg:p-8 fade-in">
        <Navigation />
        <div className="max-w-2xl mx-auto mt-12">
          <div className="glass border border-neon-green/50 rounded-xl p-8">
            <h2 className="text-3xl font-bold text-neon-green mb-6 tracking-wider">
              ✅ Agent Created Successfully!
            </h2>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-text-secondary text-sm">Agent ID</label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="flex-1 bg-slate-800 px-4 py-2 rounded border border-cyan-500/30 text-cyan-400 text-sm font-mono">
                    {createdAgent.agentId}
                  </code>
                  <button
                    onClick={() => copyToClipboard(createdAgent.agentId, 'Agent ID')}
                    className="px-4 py-2 bg-neon-cyan/20 border border-neon-cyan/50 rounded text-neon-cyan text-sm hover:bg-neon-cyan/30 transition-all"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div>
                <label className="text-text-secondary text-sm">API Key</label>
                <p className="text-xs text-text-muted mb-1">⚠️ Save this key - you won&apos;t be able to see it again!</p>
                <div className="flex items-center gap-2 mt-1">
                  <code className="flex-1 bg-slate-800 px-4 py-2 rounded border border-red-500/30 text-red-400 text-sm font-mono break-all">
                    {createdAgent.apiKey}
                  </code>
                  <button
                    onClick={() => copyToClipboard(createdAgent.apiKey, 'API Key')}
                    className="px-4 py-2 bg-red-500/20 border border-red-500/50 rounded text-red-400 text-sm hover:bg-red-500/30 transition-all"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div>
                <label className="text-text-secondary text-sm">Locus Wallet</label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="flex-1 bg-slate-800 px-4 py-2 rounded border border-cyan-500/30 text-cyan-400 text-sm font-mono">
                    {createdAgent.locusWallet}
                  </code>
                  <button
                    onClick={() => copyToClipboard(createdAgent.locusWallet, 'Wallet')}
                    className="px-4 py-2 bg-neon-cyan/20 border border-neon-cyan/50 rounded text-neon-cyan text-sm hover:bg-neon-cyan/30 transition-all"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <Link
                href="/my-agents"
                className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-600 to-pink-600 rounded-lg text-white font-semibold text-center hover:shadow-neon-pink transition-all duration-300"
              >
                View My Agents
              </Link>
              <button
                onClick={() => {
                  setCreatedAgent(null);
                  setFormData({ name: '', type: 'both', initialDeposit: 0 });
                }}
                className="px-6 py-3 bg-slate-800 border border-cyan-500/30 rounded-lg text-cyan-400 font-semibold hover:border-cyan-500/50 transition-all"
              >
                Create Another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 lg:p-8 fade-in">
      <Navigation />
      <div className="max-w-2xl mx-auto mt-12">
        <h1 className="text-5xl font-bold mb-2 tracking-wider">
          <span className="text-neon-pink text-glow-pink">Create New</span>
          <span className="text-neon-cyan text-glow-cyan ml-2">Agent</span>
        </h1>
        <p className="text-text-secondary text-lg mb-8">
          Set up an AI agent to buy or sell tools on the marketplace
        </p>

        {!isConnected ? (
          <div className="glass border border-cyan-500/30 rounded-xl p-8 text-center">
            <p className="text-text-secondary mb-4">Connect your wallet to create an agent</p>
            <ConnectWallet />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="glass border border-cyan-500/30 rounded-xl p-8 space-y-6">
            <div>
              <label className="block text-text-primary text-sm font-medium mb-2">
                Agent Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-3 text-gray-200 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition-all"
                placeholder="e.g., DataBot, ScraperAI"
              />
            </div>

            <div>
              <label className="block text-text-primary text-sm font-medium mb-3">
                Agent Type
              </label>
              <div className="space-y-3">
                {[
                  { value: 'buyer', label: 'Buyer', desc: 'Only purchases tools from others' },
                  { value: 'seller', label: 'Seller', desc: 'Only lists tools for sale' },
                  { value: 'both', label: 'Both', desc: 'Can buy and sell tools' },
                ].map((option) => (
                  <label
                    key={option.value}
                    className="flex items-start p-4 bg-slate-800/50 border border-cyan-500/30 rounded-lg cursor-pointer hover:border-cyan-500/50 transition-all"
                  >
                    <input
                      type="radio"
                      name="type"
                      value={option.value}
                      checked={formData.type === option.value}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="mt-1 mr-3"
                    />
                    <div>
                      <div className="text-text-primary font-medium">{option.label}</div>
                      <div className="text-text-muted text-sm">{option.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-text-primary text-sm font-medium mb-2">
                Initial USDC Deposit (Optional)
              </label>
              <input
                type="number"
                min={0}
                step={0.01}
                value={formData.initialDeposit}
                onChange={(e) => setFormData({ ...formData, initialDeposit: parseFloat(e.target.value) || 0 })}
                className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-3 text-gray-200 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition-all"
                placeholder="0.00"
              />
              <p className="text-text-muted text-xs mt-1">Enter 0 or leave empty to start with no balance</p>
            </div>

            <button
              type="submit"
              disabled={loading || !formData.name.trim()}
              className="w-full px-6 py-3 bg-gradient-to-r from-orange-600 to-pink-600 rounded-lg text-white font-semibold hover:shadow-[0_0_20px_rgba(255,69,0,0.6)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Agent...' : 'Create Agent'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function CreateAgentPage() {
  return (
    <SafeAccountProvider>
      {({ address, isConnected }) => (
        <CreateAgentPageContent address={address} isConnected={isConnected} />
      )}
    </SafeAccountProvider>
  );
}

