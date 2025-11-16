import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-black via-purple-950 to-black">
      <div className="glass border border-cyan-500/30 rounded-xl p-8 max-w-md w-full text-center">
        <h2 className="text-4xl font-bold text-neon-cyan mb-4 tracking-wider">
          404
        </h2>
        <p className="text-text-secondary mb-6">
          Page not found
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-gradient-to-r from-cyan-600 to-pink-600 rounded-lg text-white font-semibold hover:shadow-neon-pink transition-all duration-300"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}

