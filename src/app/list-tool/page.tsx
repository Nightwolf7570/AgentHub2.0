'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import Navigation from '@/components/Navigation';
import ConnectWallet from '@/components/ConnectWallet';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { SafeAccountProvider } from '@/components/SafeAccountProvider';

interface Agent {
  id: string;
  name: string;
  type: string;
}

interface TestResult {
  success: boolean;
  responseTime?: number;
  response?: any;
  error?: string;
  statusCode?: number;
}

function ListToolPageContent({ address, isConnected }: { address?: string; isConnected: boolean }) {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [formData, setFormData] = useState({
    agentId: '',
    name: '',
    description: '',
    category: 'Web Scraping',
    price: 5.0,
    endpoint: '',
    exampleRequest: '{\n  "input": "example data"\n}',
    expectedResponse: '{\n  "result": "processed data"\n}',
  });

  useEffect(() => {
    if (isConnected && address) {
      fetchAgents();
    }
  }, [isConnected, address]);

  const fetchAgents = async () => {
    if (!address) return;
    
    try {
      const response = await fetch(`/api/agent/list?wallet=${address}`);
      const data = await response.json();
      
      if (data.success) {
        // Filter to only seller/both agents
        const sellerAgents = data.agents.filter(
          (a: Agent) => a.type === 'seller' || a.type === 'both'
        );
        setAgents(sellerAgents);
      }
    } catch (error) {
      toast.error('Failed to fetch agents');
    }
  };

  const handleTest = async () => {
    if (!formData.endpoint || !formData.exampleRequest) {
      toast.error('Please fill in endpoint and example request');
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      const response = await fetch('/api/tool/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: formData.endpoint,
          exampleRequest: formData.exampleRequest,
          timeout: 10000,
        }),
      });

      const data = await response.json();
      setTestResult(data);
      
      if (data.success) {
        toast.success('Endpoint test passed!');
      } else {
        toast.error(data.error || 'Endpoint test failed');
      }
    } catch (error) {
      toast.error('Failed to test endpoint');
      setTestResult({ success: false, error: 'Network error' });
    } finally {
      setTesting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected || !address) {
      toast.error('Please connect your wallet');
      return;
    }

    if (!testResult || !testResult.success) {
      toast.error('Please test the endpoint first and ensure it passes');
      return;
    }

    if (!formData.agentId) {
      toast.error('Please select an agent');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/tool/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          walletAddress: address,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to publish tool');
      }

      toast.success('Tool published successfully!');
      // Reset form
      setFormData({
        agentId: '',
        name: '',
        description: '',
        category: 'Web Scraping',
        price: 5.0,
        endpoint: '',
        exampleRequest: '{\n  "input": "example data"\n}',
        expectedResponse: '{\n  "result": "processed data"\n}',
      });
      setTestResult(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to publish tool');
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen p-6 lg:p-8 fade-in">
        <Navigation />
        <div className="max-w-6xl mx-auto mt-12 text-center">
          <p className="text-text-secondary mb-4">Connect your wallet to list a tool</p>
          <ConnectWallet />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 lg:p-8 fade-in">
      <Navigation />
      <div className="max-w-6xl mx-auto mt-8">
        <h1 className="text-5xl font-bold mb-2 tracking-wider">
          <span className="text-neon-pink text-glow-pink">List New Tool</span>
          <span className="text-neon-cyan text-glow-cyan ml-2">for Sale</span>
        </h1>
        <p className="text-text-secondary mb-8">
          Publish your AI tool to the marketplace (Publishing costs $1 USDC)
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="glass border border-cyan-500/30 rounded-xl p-6 space-y-6">
              <div>
                <label className="block text-text-primary text-sm font-medium mb-2">
                  Select Agent *
                </label>
                <select
                  required
                  value={formData.agentId}
                  onChange={(e) => setFormData({ ...formData, agentId: e.target.value })}
                  className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-3 text-gray-200 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50"
                >
                  <option value="">Choose an agent...</option>
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name} ({agent.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-text-primary text-sm font-medium mb-2">
                  Tool Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-3 text-gray-200 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50"
                  placeholder="e.g., PDF Text Extractor"
                />
              </div>

              <div>
                <label className="block text-text-primary text-sm font-medium mb-2">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-3 text-gray-200 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50"
                  placeholder="Describe what your tool does..."
                />
              </div>

              <div>
                <label className="block text-text-primary text-sm font-medium mb-2">
                  Category *
                </label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-3 text-gray-200 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50"
                >
                  <option>Web Scraping</option>
                  <option>Email</option>
                  <option>Payments</option>
                  <option>PDF Processing</option>
                  <option>Data Enrichment</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="block text-text-primary text-sm font-medium mb-2">
                  Price (USDC) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  step={0.01}
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-3 text-gray-200 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50"
                  placeholder="5.00"
                />
              </div>

              <div>
                <label className="block text-text-primary text-sm font-medium mb-2">
                  API Endpoint URL *
                </label>
                <input
                  type="url"
                  required
                  value={formData.endpoint}
                  onChange={(e) => setFormData({ ...formData, endpoint: e.target.value })}
                  className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-3 text-gray-200 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50"
                  placeholder="https://api.example.com/tool"
                />
              </div>

              <div>
                <label className="block text-text-primary text-sm font-medium mb-2">
                  Example Request (JSON) *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.exampleRequest}
                  onChange={(e) => setFormData({ ...formData, exampleRequest: e.target.value })}
                  className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-3 text-gray-200 font-mono text-sm focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50"
                  placeholder='{"input": "example data"}'
                />
              </div>

              <div>
                <label className="block text-text-primary text-sm font-medium mb-2">
                  Expected Response (JSON)
                </label>
                <textarea
                  rows={4}
                  value={formData.expectedResponse}
                  onChange={(e) => setFormData({ ...formData, expectedResponse: e.target.value })}
                  className="w-full bg-slate-800 border border-cyan-500/50 rounded-lg px-4 py-3 text-gray-200 font-mono text-sm focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50"
                  placeholder='{"result": "processed data"}'
                />
              </div>

              {/* Test Section */}
              <div className="border-t border-cyan-500/20 pt-6">
                <button
                  type="button"
                  onClick={handleTest}
                  disabled={testing || !formData.endpoint}
                  className="w-full px-4 py-2 bg-neon-cyan/20 border border-neon-cyan/50 rounded-lg text-neon-cyan font-semibold hover:bg-neon-cyan/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {testing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    'Test Endpoint'
                )}
                </button>

                {testResult && (
                  <div className={`mt-4 p-4 rounded-lg border ${
                    testResult.success
                      ? 'bg-green-500/10 border-green-500/50'
                      : 'bg-red-500/10 border-red-500/50'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      {testResult.success ? (
                        <CheckCircle className="w-5 h-5 text-green-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-400" />
                      )}
                      <span className={`font-semibold ${
                        testResult.success ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {testResult.success ? 'Test Passed' : 'Test Failed'}
                      </span>
                    </div>
                    {testResult.responseTime && (
                      <p className="text-text-secondary text-sm">
                        Response time: {testResult.responseTime}ms
                      </p>
                    )}
                    {testResult.error && (
                      <p className="text-red-400 text-sm mt-2">{testResult.error}</p>
                    )}
                    {testResult.response && (
                      <details className="mt-2">
                        <summary className="text-text-secondary text-sm cursor-pointer">View Response</summary>
                        <pre className="mt-2 text-xs bg-slate-900 p-2 rounded overflow-auto">
                          {JSON.stringify(testResult.response, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || !testResult?.success}
                className="w-full px-6 py-3 bg-gradient-to-r from-orange-600 to-pink-600 rounded-lg text-white font-semibold hover:shadow-[0_0_20px_rgba(255,69,0,0.6)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Publishing...' : 'Publish Tool ($1 USDC)'}
              </button>
            </div>
          </form>

          {/* Preview Card */}
          <div className="glass border border-cyan-500/30 rounded-xl p-6 h-fit">
            <h3 className="text-xl font-bold text-neon-cyan mb-4">Tool Preview</h3>
            <div className="space-y-4">
              <div>
                <p className="text-text-muted text-xs mb-1">Name</p>
                <p className="text-text-primary font-semibold">
                  {formData.name || 'Untitled Tool'}
                </p>
              </div>
              <div>
                <p className="text-text-muted text-xs mb-1">Category</p>
                <p className="text-text-primary">{formData.category}</p>
              </div>
              <div>
                <p className="text-text-muted text-xs mb-1">Price</p>
                <p className="text-2xl font-black text-neon-orange">
                  ${formData.price.toFixed(2)} USDC
                </p>
              </div>
              <div>
                <p className="text-text-muted text-xs mb-1">Description</p>
                <p className="text-text-secondary text-sm">
                  {formData.description || 'No description provided'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ListToolPage() {
  return (
    <SafeAccountProvider>
      {({ address, isConnected }) => (
        <ListToolPageContent address={address} isConnected={isConnected} />
      )}
    </SafeAccountProvider>
  );
}

