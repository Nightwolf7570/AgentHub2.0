'use client';

import { useEffect, useState } from 'react';
import { PauseIcon, PlayIcon } from './CyberIcons';

export default function PauseControl() {
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPauseStatus();
    // Poll every 2 seconds to update status
    const interval = setInterval(fetchPauseStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchPauseStatus = async () => {
    try {
      const response = await fetch('/api/pause');
      if (!response.ok) {
        throw new Error('Failed to fetch pause status');
      }
      const data = await response.json();
      setPaused(data.paused);
      setError(null);
    } catch (error) {
      console.error('Error fetching pause status:', error);
      setError('Connection error');
    }
  };

  const togglePause = async () => {
    if (loading) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const action = paused ? 'resume' : 'pause';
      const response = await fetch('/api/pause', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to toggle pause');
      }

      const data = await response.json();
      setPaused(data.paused);
      
      // Refresh status after a short delay to ensure it's updated
      setTimeout(fetchPauseStatus, 500);
    } catch (error) {
      console.error('Error toggling pause:', error);
      setError(error instanceof Error ? error.message : 'Failed to toggle');
      // Still try to refresh status
      setTimeout(fetchPauseStatus, 1000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={togglePause}
      disabled={loading}
      className={`
        glass px-4 py-2 rounded-lg border transition-all duration-300
        flex items-center space-x-2
        ${paused 
          ? 'border-neon-orange/50 hover:border-neon-orange/80' 
          : 'border-neon-green/50 hover:border-neon-green/80'
        }
        hover:scale-105 active:scale-95
        disabled:opacity-50 disabled:cursor-not-allowed
        ${error ? 'border-red-500/50' : ''}
      `}
      style={{
        boxShadow: paused 
          ? '0 0 15px rgba(255, 69, 0, 0.4)' 
          : '0 0 15px rgba(57, 255, 20, 0.4)',
      }}
      title={paused ? 'Click to resume transactions' : 'Click to pause transactions'}
    >
      {paused ? (
        <>
          <PauseIcon color="#FF4500" size={14} />
          <span className="text-neon-orange font-semibold text-sm tracking-wide">
            PAUSED
          </span>
        </>
      ) : (
        <>
          <PlayIcon color="#39FF14" size={14} />
          <span className="text-neon-green font-semibold text-sm tracking-wide">
            ACTIVE
          </span>
        </>
      )}
      {error && (
        <span className="text-red-400 text-xs ml-1" title={error}>
          !
        </span>
      )}
    </button>
  );
}

