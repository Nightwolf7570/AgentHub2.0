'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-black via-purple-950 to-black">
      <div className="glass border border-red-500/30 rounded-xl p-8 max-w-md w-full">
        <h2 className="text-2xl font-bold text-red-400 mb-4 tracking-wider">
          Something went wrong!
        </h2>
        <p className="text-text-secondary mb-6">
          {error.message || 'An unexpected error occurred'}
        </p>
        <div className="flex gap-4">
          <button
            onClick={reset}
            className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-pink-600 rounded-lg text-white font-semibold hover:shadow-neon-pink transition-all duration-300"
          >
            Try again
          </button>
          <button
            onClick={() => window.location.href = '/'}
            className="px-6 py-3 bg-slate-800 border border-cyan-500/30 rounded-lg text-cyan-400 font-semibold hover:border-cyan-500/50 transition-all"
          >
            Go home
          </button>
        </div>
      </div>
    </div>
  );
}

