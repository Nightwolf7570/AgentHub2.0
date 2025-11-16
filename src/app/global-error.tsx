'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body>
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-black via-purple-950 to-black">
          <div className="glass border border-red-500/30 rounded-xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-red-400 mb-4 tracking-wider">
              Application Error
            </h2>
            <p className="text-text-secondary mb-6">
              {error.message || 'A critical error occurred'}
            </p>
            <button
              onClick={reset}
              className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-pink-600 rounded-lg text-white font-semibold hover:shadow-neon-pink transition-all duration-300"
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}

