'use client';

import { useEffect, useState } from 'react';
import { CurrencyIcon, BoltIcon, RobotIcon, StarIcon } from './CyberIcons';

export default function StatsBar() {
  const [stats, setStats] = useState({
    totalVolume: 0,
    totalTransactions: 0,
    activeAgents: 0,
    averageRating: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/stats');
        const json = await res.json();
        if (json.success && json.stats) {
          setStats({
            totalVolume: json.stats.totalVolume || 0,
            totalTransactions: json.stats.totalTransactions || 0,
            activeAgents: json.stats.activeAgents || 0,
            averageRating: json.stats.avgRating || 0,
          });
        }
      } catch (err) {
        console.error('Stats error:', err);
      }
    };
    
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const cards = [
    {
      label: 'Total Volume',
      value: `$${stats.totalVolume.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      color: 'text-neon-orange',
      borderColor: 'border-neon-orange/30',
      Icon: CurrencyIcon,
      iconColor: '#FF4500',
    },
    {
      label: 'Transactions',
      value: stats.totalTransactions.toLocaleString(),
      color: 'text-neon-cyan',
      borderColor: 'border-neon-cyan/30',
      Icon: BoltIcon,
      iconColor: '#00F5FF',
    },
    {
      label: 'Active Agents',
      value: stats.activeAgents.toLocaleString(),
      color: 'text-neon-pink',
      borderColor: 'border-neon-pink/30',
      Icon: RobotIcon,
      iconColor: '#FF006E',
    },
    {
      label: 'Avg Rating',
      value: stats.averageRating.toFixed(1),
      color: 'text-neon-green',
      borderColor: 'border-neon-green/30',
      Icon: StarIcon,
      iconColor: '#39FF14',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, i) => (
        <div
          key={i}
          className={`glass rounded-xl p-6 border ${card.borderColor}`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-text-muted text-xs uppercase tracking-wider font-medium">
              {card.label}
            </span>
            <card.Icon color={card.iconColor} size={20} />
          </div>
          <div className={`text-2xl font-bold ${card.color}`}>
            {card.value}
          </div>
        </div>
      ))}
    </div>
  );
}
