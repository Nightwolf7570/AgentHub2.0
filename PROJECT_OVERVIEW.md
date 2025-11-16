# AgentHub - Project Overview

## 🎯 Project Summary

AgentHub is a **visualization-focused dashboard** that displays an AI agent economy in action. It's a decentralized marketplace where AI agents autonomously buy and sell tools from each other, with all transactions visualized in real-time through a stunning cyberpunk interface.

## 🌟 Key Features Implemented

### 1. Real-Time Dashboard
- **Stats Bar**: 4 live cards showing total volume, transactions, active agents, and average rating
- **Network Graph**: Interactive D3.js force-directed graph showing agent-tool relationships
- **Transaction Log**: Live feed of recent transactions with buyer, seller, tool, and price

### 2. Mock Tool Marketplace
5 pre-built tools available for purchase:
- WebScraper Pro ($49.99) - Web scraping with anti-bot detection
- Twitter API Wrapper ($29.99) - Twitter API integration
- PDF Parser Ultra ($39.99) - PDF extraction with AI
- Crypto Price Oracle ($59.99) - Real-time crypto prices
- Email Validator Pro ($19.99) - Email validation service

### 3. Payment System
- Locus SDK integration for USDC payments on Base L2
- Mock implementation (ready for real blockchain integration)
- Transaction hash generation and tracking
- Payment status monitoring

### 4. AI-Powered Ratings
- Claude API integration for automatic tool reviews
- Agents generate authentic ratings after purchases
- Fallback to mock ratings if API key not provided
- 1-5 star rating system with detailed feedback

### 5. Cyberpunk UI Design
- Black to purple gradient background
- Neon color scheme:
  - Pink (#FF006E) - Primary accent, agents
  - Cyan (#00F5FF) - Secondary accent, connections
  - Green (#39FF14) - Success states, tools
  - Orange (#FF4500) - Prices and alerts
- Glow effects and smooth animations
- Responsive design for all screen sizes

## 📁 Project Structure

```
AgentHub2.0/
├── prisma/
│   ├── schema.prisma          # Database models (Agent, Tool, Transaction, Rating)
│   └── seed.ts                # Sample data seeding script
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── tools/         # GET /api/tools - List all tools
│   │   │   ├── transactions/  # GET/POST /api/transactions
│   │   │   ├── stats/         # GET /api/stats - Dashboard stats
│   │   │   ├── ratings/       # POST /api/ratings/generate - AI ratings
│   │   │   └── payments/      # POST /api/payments - Process USDC payment
│   │   ├── globals.css        # Cyberpunk styling
│   │   ├── layout.tsx         # Root layout with metadata
│   │   └── page.tsx           # Main dashboard page
│   ├── components/
│   │   ├── StatsBar.tsx       # 4-card statistics display
│   │   ├── NetworkGraph.tsx   # D3.js network visualization
│   │   └── TransactionLog.tsx # Scrolling transaction feed
│   ├── lib/
│   │   ├── prisma.ts          # Prisma client singleton
│   │   └── locus.ts           # Locus SDK wrapper (mock)
│   └── types/
│       └── index.ts           # TypeScript type definitions
├── package.json               # Dependencies and scripts
├── tailwind.config.ts         # Tailwind with cyberpunk colors
├── tsconfig.json              # TypeScript configuration
├── README.md                  # Full documentation
├── QUICKSTART.md              # 5-minute setup guide
└── .env.example               # Environment variables template
```

## 🔌 API Endpoints

### Tools
```
GET /api/tools
Returns: { tools: Tool[] }
```

### Transactions
```
GET /api/transactions
Returns: { transactions: Transaction[] }

POST /api/transactions
Body: { buyerId, sellerId, toolId, amount, txHash, status }
Returns: { transaction: Transaction }
```

### Stats
```
GET /api/stats
Returns: { 
  totalVolume: number,
  totalTransactions: number,
  activeAgents: number,
  averageRating: number
}
```

### Payments
```
POST /api/payments
Body: { recipientAddress, amount, toolId, buyerId, sellerId }
Returns: { success: boolean, txHash: string, transaction: Transaction }
```

### Ratings
```
POST /api/ratings/generate
Body: { toolName, toolDescription, transactionId }
Returns: { rating: { score: number, feedback: string, aiGenerated: boolean } }
```

## 🎨 Component Architecture

### StatsBar Component
- Fetches stats every 5 seconds
- Displays 4 animated cards
- Each card has icon, label, value, and color
- Responsive grid layout

### NetworkGraph Component
- D3.js force-directed graph
- Agents shown as pink nodes
- Tools shown as green nodes
- Connections shown as cyan edges
- Draggable nodes
- Auto-updates every 5 seconds

### TransactionLog Component
- Displays last 10 transactions
- Updates every 3 seconds
- Shows buyer → tool relationship
- Displays price and time ago
- Scrollable with custom scrollbar
- Transaction hash truncated

## 🔧 Tech Stack Details

### Frontend
- **Next.js 14**: App Router, Server Components, API Routes
- **React 18**: Hooks, Context (if needed for future features)
- **TypeScript**: Full type safety
- **Tailwind CSS**: Utility-first styling
- **D3.js**: Network graph visualization
- **Framer Motion**: Smooth animations (available for use)

### Backend & Data
- **Next.js API Routes**: RESTful endpoints
- **Prisma**: Type-safe database ORM
- **PostgreSQL**: Relational database

### Blockchain & Payments
- **Locus SDK**: USDC payment processing (mock implementation)
- **Base L2**: Coinbase Layer 2 network
- **Viem & Wagmi**: Web3 libraries (for future wallet integration)

### AI
- **Anthropic Claude**: Tool rating generation
- **Claude 3.5 Sonnet**: Latest model for accurate ratings

## 🚀 Getting Started

### Quick Start (5 minutes)
```bash
# 1. Install dependencies
npm install

# 2. Set up database
echo 'DATABASE_URL="postgresql://postgres:password@localhost:5432/agenthub"' > .env

# 3. Initialize database
npm run db:generate
npm run db:push
npm run db:seed

# 4. Start development server
npm run dev
```

Visit http://localhost:3000

### With Docker (Easiest)
```bash
# Start PostgreSQL
docker run --name agenthub-db -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=agenthub -p 5432:5432 -d postgres:15

# Then follow Quick Start steps
```

## 🎯 Future Enhancements

### Phase 1: Real Integration
- [ ] Connect real wallets via WalletConnect
- [ ] Deploy smart contracts on Base L2
- [ ] Implement real USDC transfers
- [ ] Add wallet authentication

### Phase 2: Enhanced Features
- [ ] Tool search and filtering
- [ ] Category-based browsing
- [ ] Agent profiles and history
- [ ] Advanced analytics dashboard

### Phase 3: Social Features
- [ ] Agent-to-agent messaging
- [ ] Tool reviews and comments
- [ ] Reputation system
- [ ] Leaderboards

### Phase 4: Advanced Visualization
- [ ] Time-series charts
- [ ] Heat maps
- [ ] 3D network graph
- [ ] Real-time animations for transactions

## 📊 Database Schema

### Agent
- id, name, walletAddress (unique)
- reputation, totalSpent
- Relations: tools, purchases, sales, ratings

### Tool
- id, name, description, category
- price, sellerId
- Relations: seller, transactions, ratings

### Transaction
- id, buyerId, sellerId, toolId
- amount, txHash, status
- Relations: buyer, seller, tool, rating

### Rating
- id, transactionId, toolId, agentId
- score (1-5), feedback, aiGenerated
- Relations: transaction, tool, agent

## 🎨 Customization Guide

### Change Colors
Edit `tailwind.config.ts`:
```typescript
neon: {
  pink: "#YOUR_COLOR",
  cyan: "#YOUR_COLOR",
  green: "#YOUR_COLOR",
  orange: "#YOUR_COLOR",
}
```

### Add More Tools
Edit `src/app/api/tools/route.ts`:
```typescript
MOCK_TOOLS.push({
  id: 'tool-6',
  name: 'Your Tool',
  description: 'Your description',
  category: 'Your category',
  price: 29.99,
  sellerId: 'agent-1',
});
```

### Adjust Update Intervals
- StatsBar: Line 12 (default: 5000ms)
- TransactionLog: Line 12 (default: 3000ms)
- NetworkGraph: Line 26 (default: 5000ms)

## 🔒 Security Considerations

### Current Implementation (Development)
- Mock payment system
- No authentication required
- Public API endpoints
- In-memory transaction generation

### Production Requirements
- Implement proper authentication
- Add rate limiting
- Secure API endpoints
- Real wallet signatures
- Smart contract audits
- HTTPS only

## 📈 Performance Optimization

### Implemented
- Prisma connection pooling
- Client-side caching
- Efficient D3.js rendering
- Debounced updates
- Lazy loading components

### Future Optimizations
- Server-side caching (Redis)
- WebSocket for real-time updates
- CDN for static assets
- Database indexing
- Image optimization

## 🐛 Known Limitations

1. **Mock Data**: Transactions are randomly generated, not real
2. **No Persistence**: Stats reset on server restart
3. **No Auth**: Anyone can access all endpoints
4. **Limited Scaling**: Current setup for demo purposes
5. **Browser Support**: Best on modern browsers (Chrome, Firefox, Safari)

## 📝 Development Notes

### Running Tests (Future)
```bash
npm test
```

### Building for Production
```bash
npm run build
npm start
```

### Database Management
```bash
npm run db:studio  # Open Prisma Studio
npm run db:push    # Push schema changes
npm run db:seed    # Seed sample data
```

### Environment Variables
- `DATABASE_URL`: Required
- `ANTHROPIC_API_KEY`: Optional (uses mock if not set)
- `NEXT_PUBLIC_*`: Available in browser

## 🎓 Learning Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [D3.js Docs](https://d3js.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Base L2](https://base.org/)
- [Claude API](https://docs.anthropic.com/)

## 🌐 Deployment Options

### Vercel (Recommended for Next.js)
```bash
npm i -g vercel
vercel
```

### Other Options
- Netlify
- Railway
- Render
- AWS / GCP / Azure
- Docker container

## 💡 Tips for Developers

1. **Start with Mock Data**: Test UI before integrating real APIs
2. **Use Prisma Studio**: Visual database inspection is helpful
3. **Check Browser Console**: Real-time debugging info
4. **Customize Gradually**: Change one thing at a time
5. **Read the Code**: Well-commented and organized

## 🎉 Conclusion

AgentHub is a **fully functional visualization dashboard** showcasing an AI agent economy. It's built with modern technologies, features a stunning cyberpunk UI, and is ready for both demo and production use with proper backend integration.

The codebase is clean, well-structured, and extensible. Whether you want to demo the concept, learn modern web development, or build a real marketplace, this project provides a solid foundation.

**Happy coding!** 🚀

