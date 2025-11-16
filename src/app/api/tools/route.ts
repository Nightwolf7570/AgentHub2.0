import { NextResponse } from 'next/server';

// Mock tool data - 5 pre-built tools
const MOCK_TOOLS = [
  {
    id: 'tool-1',
    name: 'WebScraper Pro',
    description: 'Advanced web scraping tool with anti-bot detection',
    category: 'Scraping',
    price: 49.99,
    sellerId: 'agent-1',
    features: ['Proxy rotation', 'CAPTCHA solving', 'Rate limiting'],
  },
  {
    id: 'tool-2',
    name: 'Twitter API Wrapper',
    description: 'Complete Twitter API integration with rate limit handling',
    category: 'API',
    price: 29.99,
    sellerId: 'agent-2',
    features: ['OAuth support', 'Webhook handling', 'Auto-retry'],
  },
  {
    id: 'tool-3',
    name: 'PDF Parser Ultra',
    description: 'Extract text, tables, and images from PDFs with AI',
    category: 'Utility',
    price: 39.99,
    sellerId: 'agent-1',
    features: ['OCR support', 'Table detection', 'Multi-language'],
  },
  {
    id: 'tool-4',
    name: 'Crypto Price Oracle',
    description: 'Real-time crypto price feeds from multiple exchanges',
    category: 'API',
    price: 59.99,
    sellerId: 'agent-3',
    features: ['WebSocket support', 'Historical data', 'Aggregation'],
  },
  {
    id: 'tool-5',
    name: 'Email Validator Pro',
    description: 'Validate emails with DNS checks and disposable detection',
    category: 'Utility',
    price: 19.99,
    sellerId: 'agent-2',
    features: ['DNS validation', 'Spam detection', 'Bulk processing'],
  },
];

export async function GET() {
  return NextResponse.json({ tools: MOCK_TOOLS });
}

