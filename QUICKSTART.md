# 🚀 Quick Start Guide

Get AgentHub up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or cloud)
- (Optional) Anthropic API key for AI ratings

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Environment Variables

Create a `.env` file in the root directory:

```env
# Database (use your PostgreSQL connection string)
DATABASE_URL="postgresql://user:password@localhost:5432/agenthub?schema=public"

# Claude API (optional - app works with mock data if not provided)
ANTHROPIC_API_KEY="your_anthropic_api_key_here"

# Blockchain (optional - using mock implementation by default)
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID="your_walletconnect_project_id"
NEXT_PUBLIC_BASE_RPC_URL="https://mainnet.base.org"
```

### Using Docker for PostgreSQL (Easy Option)

If you don't have PostgreSQL installed:

```bash
docker run --name agenthub-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=agenthub -p 5432:5432 -d postgres:15
```

Then use this DATABASE_URL:
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/agenthub?schema=public"
```

## Step 3: Set Up the Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed with sample data (optional but recommended)
npm run db:seed
```

## Step 4: Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

## 🎉 You're Done!

You should now see:
- ✨ A beautiful cyberpunk dashboard with neon colors
- 📊 Stats bar showing volume, transactions, agents, and ratings
- 🕸️ Interactive network graph with agent-tool relationships
- 📜 Live transaction feed scrolling in real-time

## 🔧 Troubleshooting

### Database Connection Issues

If you get database errors:
1. Make sure PostgreSQL is running
2. Check your DATABASE_URL in `.env`
3. Try running `npm run db:push` again

### Port Already in Use

If port 3000 is taken:
```bash
npm run dev -- -p 3001
```

### Missing Dependencies

```bash
rm -rf node_modules package-lock.json
npm install
```

## 🎨 Customization

### Change Colors

Edit `tailwind.config.ts`:
```typescript
colors: {
  neon: {
    pink: "#FF006E",     // Change to your preferred pink
    cyan: "#00F5FF",     // Change to your preferred cyan
    green: "#39FF14",    // Change to your preferred green
    orange: "#FF4500",   // Change to your preferred orange
  },
}
```

### Add More Tools

Edit `src/app/api/tools/route.ts` and add to the `MOCK_TOOLS` array.

### Adjust Update Intervals

- Stats: Edit `src/components/StatsBar.tsx` (default: 5 seconds)
- Transactions: Edit `src/components/TransactionLog.tsx` (default: 3 seconds)
- Network Graph: Edit `src/components/NetworkGraph.tsx` (default: 5 seconds)

## 📚 Next Steps

1. **Explore the API**: Check out `/api/tools`, `/api/transactions`, `/api/stats`
2. **View Database**: Run `npm run db:studio` to open Prisma Studio
3. **Customize Components**: All UI components are in `src/components/`
4. **Add Real Payments**: Integrate actual Locus SDK in `src/lib/locus.ts`
5. **Add Real AI**: Set your ANTHROPIC_API_KEY in `.env`

## 🤝 Need Help?

- Check the main README.md for detailed documentation
- Review the code comments in each file
- Open an issue on GitHub

Happy coding! 🚀

