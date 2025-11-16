'use client';

interface IconProps {
  className?: string;
  color?: string;
  size?: number;
}

// Currency/Dollar icon for Total Volume
export function CurrencyIcon({ className = '', color = '#FF4500', size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ filter: `drop-shadow(0 0 8px ${color})` }}
    >
      <path
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.35-1.87-2.49-3.66-3.01z"
        fill={color}
        stroke={color}
        strokeWidth="0.5"
      />
    </svg>
  );
}

// Lightning/Bolt icon for Transactions
export function BoltIcon({ className = '', color = '#00F5FF', size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ filter: `drop-shadow(0 0 8px ${color})` }}
    >
      <path
        d="M7 2v11h3v9l7-12h-4l4-8z"
        fill={color}
        stroke={color}
        strokeWidth="0.5"
      />
      <path
        d="M11 13H7V2h4v11zm2 8v-8h4l-4 8z"
        fill={color}
        opacity="0.6"
      />
    </svg>
  );
}

// Robot/AI icon for Active Agents
export function RobotIcon({ className = '', color = '#FF006E', size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ filter: `drop-shadow(0 0 8px ${color})` }}
    >
      <rect
        x="4"
        y="6"
        width="16"
        height="12"
        rx="2"
        fill={color}
        stroke={color}
        strokeWidth="0.5"
      />
      <circle cx="9" cy="11" r="1.5" fill="#000" />
      <circle cx="15" cy="11" r="1.5" fill="#000" />
      <rect
        x="9"
        y="14"
        width="6"
        height="2"
        rx="1"
        fill={color}
        opacity="0.8"
      />
      <rect
        x="6"
        y="4"
        width="3"
        height="2"
        rx="1"
        fill={color}
      />
      <rect
        x="15"
        y="4"
        width="3"
        height="2"
        rx="1"
        fill={color}
      />
      <path
        d="M10 18h4"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Star icon for Avg Rating
export function StarIcon({ className = '', color = '#39FF14', size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ filter: `drop-shadow(0 0 8px ${color})` }}
    >
      <path
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        fill={color}
        stroke={color}
        strokeWidth="0.5"
      />
    </svg>
  );
}

// Network/Connection icon (alternative)
export function NetworkIcon({ className = '', color = '#00F5FF', size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ filter: `drop-shadow(0 0 8px ${color})` }}
    >
      <circle cx="12" cy="12" r="3" fill={color} />
      <circle cx="5" cy="5" r="2" fill={color} opacity="0.6" />
      <circle cx="19" cy="5" r="2" fill={color} opacity="0.6" />
      <circle cx="5" cy="19" r="2" fill={color} opacity="0.6" />
      <circle cx="19" cy="19" r="2" fill={color} opacity="0.6" />
      <line
        x1="12"
        y1="9"
        x2="7"
        y2="5"
        stroke={color}
        strokeWidth="1"
        opacity="0.4"
      />
      <line
        x1="12"
        y1="9"
        x2="17"
        y2="5"
        stroke={color}
        strokeWidth="1"
        opacity="0.4"
      />
      <line
        x1="12"
        y1="15"
        x2="7"
        y2="19"
        stroke={color}
        strokeWidth="1"
        opacity="0.4"
      />
      <line
        x1="12"
        y1="15"
        x2="17"
        y2="19"
        stroke={color}
        strokeWidth="1"
        opacity="0.4"
      />
    </svg>
  );
}

// Transaction/Exchange icon (alternative)
export function TransactionIcon({ className = '', color = '#00F5FF', size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ filter: `drop-shadow(0 0 8px ${color})` }}
    >
      <path
        d="M7 18l-4-4 4-4M17 6l4 4-4 4"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M3 14h18M21 10H3"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  );
}

// Pause icon - two vertical bars
export function PauseIcon({ className = '', color = '#FF4500', size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ filter: `drop-shadow(0 0 6px ${color})` }}
    >
      <rect x="6" y="4" width="4" height="16" rx="1" fill={color} />
      <rect x="14" y="4" width="4" height="16" rx="1" fill={color} />
    </svg>
  );
}

// Play/Resume icon - triangle pointing right
export function PlayIcon({ className = '', color = '#39FF14', size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ filter: `drop-shadow(0 0 6px ${color})` }}
    >
      <path
        d="M8 5v14l11-7z"
        fill={color}
        stroke={color}
        strokeWidth="0.5"
      />
    </svg>
  );
}

