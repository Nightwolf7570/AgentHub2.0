'use client';

import StatsBar from '@/components/StatsBar';
import NetworkGraph from '@/components/NetworkGraph';
import TransactionLog from '@/components/TransactionLog';
import PauseControl from '@/components/PauseControl';
import Navigation from '@/components/Navigation';
import ConnectWallet from '@/components/ConnectWallet';

export default function Home() {
  return (
    <main className="min-h-screen p-6 lg:p-8 fade-in">
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <header className="mb-8 slide-in">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-6xl font-bold mb-2 tracking-wider">
                <span className="text-neon-pink text-glow-pink">Agent</span>
                <span className="text-neon-cyan text-glow-cyan ml-2">Hub</span>
              </h1>
              <p className="text-text-secondary text-lg mt-2">
                AI Agent Tool Marketplace • Powered by Base L2
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-3 glass px-6 py-3 rounded-xl border border-neon-green/30 glow-green shadow-[0_0_10px_rgba(57,255,20,0.5)]">
                <div className="w-3 h-3 bg-neon-green rounded-full animate-pulse shadow-[0_0_10px_rgba(57,255,20,0.8)]"></div>
                <span className="text-neon-green font-semibold text-sm tracking-wide">NETWORK LIVE</span>
              </div>
              <PauseControl />
              <ConnectWallet />
            </div>
          </div>
        </header>

        {/* Navigation */}
        <Navigation />

        {/* Stats Bar */}
        <StatsBar />

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Network Graph - Takes 2 columns on large screens */}
          <div className="lg:col-span-2 h-[600px]">
            <NetworkGraph />
          </div>

          {/* Transaction Log - Takes 1 column */}
          <div className="lg:col-span-1">
            <TransactionLog />
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center text-text-muted text-sm">
          <div className="flex items-center justify-center space-x-4 flex-wrap gap-2">
            <span>Payments via USDC on Base L2</span>
            <span className="text-text-muted">•</span>
            <span>Ratings by Claude AI</span>
            <span className="text-text-muted">•</span>
            <span>Powered by Locus SDK</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
