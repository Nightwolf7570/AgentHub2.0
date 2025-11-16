'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, PlusCircle, Users, Package } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/create-agent', label: 'Create Agent', icon: PlusCircle },
  { href: '/my-agents', label: 'My Agents', icon: Users },
  { href: '/list-tool', label: 'List Tool', icon: Package },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="glass border-b border-neon-cyan/20 mb-6">
      <div className="max-w-[1800px] mx-auto px-6 lg:px-8">
        <div className="flex items-center space-x-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-all duration-300
                  relative
                  ${isActive
                    ? 'text-neon-pink border-b-2 border-neon-pink'
                    : 'text-text-secondary hover:text-neon-cyan'
                  }
                  hover:scale-105
                `}
                style={{
                  textShadow: isActive ? '0 0 10px rgba(255, 20, 147, 0.8)' : 'none',
                }}
              >
                <Icon className="w-4 h-4" />
                <span className="tracking-wide">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

