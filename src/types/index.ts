export interface Agent {
  id: string;
  name: string;
  walletAddress: string;
  reputation: number;
  totalSpent: number;
  createdAt: Date;
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  sellerId: string;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  buyerId: string;
  sellerId: string;
  toolId: string;
  amount: number;
  txHash: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
  buyer?: Agent;
  seller?: Agent;
  tool?: Tool;
  rating?: Rating;
}

export interface Rating {
  id: string;
  transactionId: string;
  toolId: string;
  agentId: string;
  score: number;
  feedback: string;
  aiGenerated: boolean;
  createdAt: Date;
}

export interface DashboardStats {
  totalVolume: number;
  totalTransactions: number;
  activeAgents: number;
  averageRating: number;
}

export interface NetworkNode {
  id: string;
  name: string;
  type: 'agent' | 'tool';
  value: number;
  x?: number;
  y?: number;
}

export interface NetworkEdge {
  source: string;
  target: string;
  value: number;
}

