'use client';

import { useEffect, useState } from 'react';
import { Transaction } from '@/types';

export default function TransactionLog() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    fetchTransactions();
    const interval = setInterval(fetchTransactions, 3000); // Update every 3 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/transactions/recent');
      const data = await response.json();
      if (data.success) {
        // Map to Transaction format
        const mapped = data.transactions.slice(0, 10).map((tx: any) => ({
          id: tx.id,
          buyer: { name: tx.buyer },
          seller: { name: tx.seller },
          tool: { name: tx.tool },
          amount: tx.price,
          createdAt: tx.timestamp,
          txHash: tx.txHash,
          rating: tx.rated ? { score: tx.rating } : undefined,
        }));
        setTransactions(mapped);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const getTimeAgo = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const seconds = Math.floor((Date.now() - dateObj.getTime()) / 1000);
    
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div className="glass rounded-xl p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-neon-pink tracking-wider text-glow-pink">
          Live Transaction Feed
        </h2>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse shadow-[0_0_8px_rgba(57,255,20,0.8)] pulse-glow"></div>
          <span className="text-neon-green text-xs font-semibold tracking-wide pulse-glow-text">LIVE</span>
        </div>
      </div>

      <div className="space-y-4 flex-1 overflow-y-auto custom-scrollbar">
        {transactions.length === 0 ? (
          <div className="text-center py-8 text-text-secondary">
            <p className="text-sm">No transactions yet</p>
            <p className="text-sm text-text-muted mt-2">Waiting for activity...</p>
          </div>
        ) : (
          transactions.map((tx, index) => {
            // Determine border color based on rating
            const rating = tx.rating?.score || 0;
            const borderColor = rating >= 5 ? 'border-l-green-500' : rating >= 4 ? 'border-l-yellow-500' : 'border-l-transparent';
            
            return (
            <div
              key={tx.id}
              className={`glass rounded-lg p-4 border border-neon-cyan/20 hover:border-neon-cyan/50 transition-all duration-300 hover:scale-[1.02] animate-slide-in cursor-pointer border-l-4 ${borderColor}`}
              style={{
                animationDelay: `${index * 0.05}s`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 245, 255, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '';
              }}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1 flex-wrap gap-1">
                    <span className="text-neon-cyan font-semibold text-sm">
                      {tx.buyer?.name || 'Unknown'}
                    </span>
                    <span className="text-text-muted">→</span>
                    <span className="text-neon-pink font-semibold text-sm shadow-sm">
                      {tx.tool?.name || 'Unknown Tool'}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    from <span className="text-neon-orange font-medium">{tx.seller?.name || 'Unknown'}</span>
                  </div>
                </div>
                <div className="text-right ml-4 flex-shrink-0">
                  <div className="text-neon-orange font-black text-3xl">
                    ${tx.amount.toFixed(2)}
                  </div>
                  <div className="mt-1">
                    <span className="bg-slate-800 rounded-full px-2 py-0.5 text-xs text-text-secondary">
                      {getTimeAgo(tx.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-[9px] text-gray-700 font-mono truncate mt-2 pt-2 border-t border-white/5">
                {tx.txHash}
              </div>
            </div>
          );
          })
        )}
      </div>
    </div>
  );
}
