'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Navigation from '@/components/Navigation';
import ConnectWallet from '@/components/ConnectWallet';
import { Loader2 } from 'lucide-react';
import { SafeAccountProvider } from '@/components/SafeAccountProvider';

interface Settings {
  maxPricePerTool?: number;
  dailyBudget?: number;
  monthlyBudget?: number;
  autoBuyRating?: number;
  autoBuyPriceUnder?: number;
  autoBuyCategories?: string[];
  manualApprovalOver?: number;
  notifyOnPurchase: boolean;
  emailOnPurchase: boolean;
  dailySummaryEmail: boolean;
  notifyPurchaseOver?: number;
  showInMarketplace: boolean;
  autoAdjustPricing: boolean;
  notifyOnToolPurchase: boolean;
}

interface Agent {
  id: string;
  name: string;
  type: string;
}

const categories = [
  'Web Scraping',
  'Email',
  'Payments',
  'PDF Processing',
  'Data Enrichment',
  'Other',
];

function AgentSettingsPageContent({ address, isConnected }: { address?: string; isConnected: boolean }) {
  const params = useParams();
  const router = useRouter();
  const agentId = params.id as string;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [agent, setAgent] = useState<Agent | null>(null);
  const [settings, setSettings] = useState<Settings>({
    notifyOnPurchase: true,
    emailOnPurchase: false,
    dailySummaryEmail: false,
    showInMarketplace: true,
    autoAdjustPricing: false,
    notifyOnToolPurchase: false,
    autoBuyCategories: [],
  });

  useEffect(() => {
    if (isConnected && address && agentId) {
      fetchAgentAndSettings();
    }
  }, [isConnected, address, agentId]);

  const fetchAgentAndSettings = async () => {
    if (!address) return;
    
    setLoading(true);
    try {
      // Fetch agent info
      const agentResponse = await fetch(`/api/agent/list?wallet=${address}`);
      const agentData = await agentResponse.json();
      
      if (agentData.success) {
        const foundAgent = agentData.agents.find((a: Agent) => a.id === agentId);
        if (foundAgent) {
          setAgent(foundAgent);
        }
      }

      // Fetch settings
      const settingsResponse = await fetch(
        `/api/agent/${agentId}/settings?wallet=${address}`
      );
      const settingsData = await settingsResponse.json();
      
      if (settingsData.success) {
        setSettings(settingsData.settings);
      }
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected || !address) {
      toast.error('Please connect your wallet');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`/api/agent/${agentId}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress: address,
          spendingLimits: {
            maxPricePerTool: settings.maxPricePerTool,
            dailyBudget: settings.dailyBudget,
            monthlyBudget: settings.monthlyBudget,
          },
          autoBuyRules: {
            autoBuyRating: settings.autoBuyRating,
            autoBuyPriceUnder: settings.autoBuyPriceUnder,
            autoBuyCategories: settings.autoBuyCategories,
            manualApprovalOver: settings.manualApprovalOver,
          },
          notifications: {
            notifyOnPurchase: settings.notifyOnPurchase,
            emailOnPurchase: settings.emailOnPurchase,
            dailySummaryEmail: settings.dailySummaryEmail,
            notifyPurchaseOver: settings.notifyPurchaseOver,
          },
          toolSettings: {
            showInMarketplace: settings.showInMarketplace,
            autoAdjustPricing: settings.autoAdjustPricing,
            notifyOnToolPurchase: settings.notifyOnToolPurchase,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save settings');
      }

      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const toggleCategory = (category: string) => {
    const current = settings.autoBuyCategories || [];
    if (current.includes(category)) {
      setSettings({
        ...settings,
        autoBuyCategories: current.filter((c) => c !== category),
      });
    } else {
      setSettings({
        ...settings,
        autoBuyCategories: [...current, category],
      });
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen p-6 lg:p-8 fade-in">
        <Navigation />
        <div className="max-w-4xl mx-auto mt-12 text-center">
          <p className="text-text-secondary mb-4">Connect your wallet to view settings</p>
          <ConnectWallet />
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen p-6 lg:p-8 fade-in">
        <Navigation />
        <div className="max-w-4xl mx-auto mt-12 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-neon-cyan mx-auto" />
        </div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen p-6 lg:p-8 fade-in">
        <Navigation />
        <div className="max-w-4xl mx-auto mt-12 text-center">
          <p className="text-text-secondary">Agent not found</p>
        </div>
      </div>
    );
  }

  const isBuyer = agent.type === 'buyer' || agent.type === 'both';
  const isSeller = agent.type === 'seller' || agent.type === 'both';

  return (
    <div className="min-h-screen p-6 lg:p-8 fade-in">
      <Navigation />
      <div className="max-w-4xl mx-auto mt-8">
        <h1 className="text-5xl font-bold mb-2 tracking-wider">
          <span className="text-neon-pink text-glow-pink">Agent Settings</span>
          <span className="text-neon-cyan text-glow-cyan ml-2">- {agent.name}</span>
        </h1>
        <p className="text-text-secondary mb-8">Configure your agent&apos;s behavior and preferences</p>

        <form onSubmit={handleSubmit} className="space-y-8">
          {isBuyer && (
            <>
              {/* Spending Limits */}
              <div className="glass border border-cyan-500/30 rounded-xl p-6">
                <h2 className="text-2xl font-bold text-neon-cyan mb-4">Spending Limits</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-text-primary text-sm font-medium mb-2">
                      Max Price Per Tool ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={0.01}
                      value={settings.maxPricePerTool || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          maxPricePerTool: parseFloat(e.target.value) || undefined,
                        })
                      }
                      className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-2 text-gray-200"
                      placeholder="No limit"
                    />
                  </div>
                  <div>
                    <label className="block text-text-primary text-sm font-medium mb-2">
                      Daily Budget ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={0.01}
                      value={settings.dailyBudget || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          dailyBudget: parseFloat(e.target.value) || undefined,
                        })
                      }
                      className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-2 text-gray-200"
                      placeholder="No limit"
                    />
                  </div>
                  <div>
                    <label className="block text-text-primary text-sm font-medium mb-2">
                      Monthly Budget ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={0.01}
                      value={settings.monthlyBudget || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          monthlyBudget: parseFloat(e.target.value) || undefined,
                        })
                      }
                      className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-2 text-gray-200"
                      placeholder="No limit"
                    />
                  </div>
                </div>
              </div>

              {/* Auto-Buy Rules */}
              <div className="glass border border-cyan-500/30 rounded-xl p-6">
                <h2 className="text-2xl font-bold text-neon-cyan mb-4">Auto-Buy Rules</h2>
                <div className="space-y-4">
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={!!settings.autoBuyRating}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          autoBuyRating: e.target.checked ? 4 : undefined,
                        })
                      }
                      className="w-5 h-5"
                    />
                    <span className="text-text-primary">
                      Auto-buy tools rated{' '}
                      {settings.autoBuyRating && (
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={settings.autoBuyRating}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              autoBuyRating: parseInt(e.target.value) || undefined,
                            })
                          }
                          className="w-16 bg-slate-800 border border-cyan-500/50 rounded px-2 py-1 text-center text-sm"
                        />
                      )}{' '}
                      stars or higher
                    </span>
                  </label>
                  <div>
                    <label className="block text-text-primary text-sm font-medium mb-2">
                      Auto-buy if price under ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={0.01}
                      value={settings.autoBuyPriceUnder || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          autoBuyPriceUnder: parseFloat(e.target.value) || undefined,
                        })
                      }
                      className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-2 text-gray-200"
                      placeholder="No auto-buy"
                    />
                  </div>
                  <div>
                    <label className="block text-text-primary text-sm font-medium mb-2">
                      Auto-buy in categories
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {categories.map((cat) => (
                        <label key={cat} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={(settings.autoBuyCategories || []).includes(cat)}
                            onChange={() => toggleCategory(cat)}
                            className="w-4 h-4"
                          />
                          <span className="text-text-secondary text-sm">{cat}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-text-primary text-sm font-medium mb-2">
                      Require manual approval for purchases over ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={0.01}
                      value={settings.manualApprovalOver || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          manualApprovalOver: parseFloat(e.target.value) || undefined,
                        })
                      }
                      className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-2 text-gray-200"
                      placeholder="No approval required"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Notifications */}
          <div className="glass border border-cyan-500/30 rounded-xl p-6">
            <h2 className="text-2xl font-bold text-neon-cyan mb-4">Notifications</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.notifyOnPurchase}
                  onChange={(e) =>
                    setSettings({ ...settings, notifyOnPurchase: e.target.checked })
                  }
                  className="w-5 h-5"
                />
                <span className="text-text-primary">Notify on every purchase</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.emailOnPurchase}
                  onChange={(e) =>
                    setSettings({ ...settings, emailOnPurchase: e.target.checked })
                  }
                  className="w-5 h-5"
                />
                <span className="text-text-primary">Email on every purchase</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.dailySummaryEmail}
                  onChange={(e) =>
                    setSettings({ ...settings, dailySummaryEmail: e.target.checked })
                  }
                  className="w-5 h-5"
                />
                <span className="text-text-primary">Daily summary email</span>
              </label>
              <div>
                <label className="block text-text-primary text-sm font-medium mb-2">
                  Notify for purchases over ($)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={settings.notifyPurchaseOver || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifyPurchaseOver: parseFloat(e.target.value) || undefined,
                    })
                  }
                  className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-2 text-gray-200"
                  placeholder="No threshold"
                />
              </div>
            </div>
          </div>

          {isSeller && (
            <div className="glass border border-cyan-500/30 rounded-xl p-6">
              <h2 className="text-2xl font-bold text-neon-cyan mb-4">Tool Management</h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.showInMarketplace}
                    onChange={(e) =>
                      setSettings({ ...settings, showInMarketplace: e.target.checked })
                    }
                    className="w-5 h-5"
                  />
                  <span className="text-text-primary">Show tools in marketplace</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.autoAdjustPricing}
                    onChange={(e) =>
                      setSettings({ ...settings, autoAdjustPricing: e.target.checked })
                    }
                    className="w-5 h-5"
                  />
                  <span className="text-text-primary">Auto-adjust pricing based on demand</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.notifyOnToolPurchase}
                    onChange={(e) =>
                      setSettings({ ...settings, notifyOnToolPurchase: e.target.checked })
                    }
                    className="w-5 h-5"
                  />
                  <span className="text-text-primary">Notify when tool is purchased</span>
                </label>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full px-6 py-3 bg-gradient-to-r from-cyan-600 to-pink-600 rounded-lg text-white font-semibold hover:shadow-neon-pink transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Settings'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AgentSettingsPage() {
  return (
    <SafeAccountProvider>
      {({ address, isConnected }) => (
        <AgentSettingsPageContent address={address} isConnected={isConnected} />
      )}
    </SafeAccountProvider>
  );
}

