# 🚀 Deployment Guide

This guide covers deploying AgentHub to various platforms.

## 📋 Pre-Deployment Checklist

- [ ] Set up production PostgreSQL database
- [ ] Obtain Anthropic API key (optional)
- [ ] Configure environment variables
- [ ] Test build locally: `npm run build`
- [ ] Update BASE_URL in code if needed
- [ ] Review security settings

## 🌐 Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

### Step 1: Install Vercel CLI
```bash
npm i -g vercel
```

### Step 2: Login
```bash
vercel login
```

### Step 3: Deploy
```bash
vercel
```

### Step 4: Set Environment Variables
In the Vercel dashboard:
1. Go to your project settings
2. Navigate to "Environment Variables"
3. Add:
   - `DATABASE_URL` (your production PostgreSQL URL)
   - `ANTHROPIC_API_KEY` (optional)
   - `NEXT_PUBLIC_BASE_RPC_URL`

### Step 5: Redeploy
```bash
vercel --prod
```

## 🐳 Docker Deployment

### Create Dockerfile
Already included in the project root:

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

### Build and Run
```bash
# Build image
docker build -t agenthub .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL="your_database_url" \
  -e ANTHROPIC_API_KEY="your_api_key" \
  agenthub
```

### Docker Compose
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
    depends_on:
      - db

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=agenthub
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

## ☁️ Railway

### Step 1: Install Railway CLI
```bash
npm i -g @railway/cli
```

### Step 2: Login
```bash
railway login
```

### Step 3: Initialize Project
```bash
railway init
```

### Step 4: Add PostgreSQL
```bash
railway add postgresql
```

### Step 5: Deploy
```bash
railway up
```

Railway will automatically:
- Detect Next.js app
- Set up build commands
- Configure environment variables
- Deploy your app

## 🌊 Netlify

### Step 1: Install Netlify CLI
```bash
npm i -g netlify-cli
```

### Step 2: Login
```bash
netlify login
```

### Step 3: Initialize
```bash
netlify init
```

### Step 4: Configure Build Settings
Netlify will auto-detect Next.js. If not:
- Build command: `npm run build`
- Publish directory: `.next`

### Step 5: Deploy
```bash
netlify deploy --prod
```

## 🔧 Environment Variables for Production

### Required
```env
DATABASE_URL="postgresql://user:pass@host:5432/db"
```

### Optional
```env
ANTHROPIC_API_KEY="sk-ant-..."
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID="..."
NEXT_PUBLIC_BASE_RPC_URL="https://mainnet.base.org"
```

### Generate Production Database URL

#### Vercel Postgres
```bash
vercel postgres create
```

#### Railway Postgres
```bash
railway add postgresql
```

#### Supabase
1. Go to https://supabase.com
2. Create new project
3. Copy connection string
4. Format: `postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres`

#### Neon
1. Go to https://neon.tech
2. Create new project
3. Copy connection string

## 📊 Database Setup in Production

### Step 1: Push Schema
```bash
DATABASE_URL="your_production_url" npm run db:push
```

### Step 2: Seed Data (Optional)
```bash
DATABASE_URL="your_production_url" npm run db:seed
```

### Step 3: Verify
```bash
DATABASE_URL="your_production_url" npm run db:studio
```

## 🔒 Security Checklist

- [ ] Use HTTPS only
- [ ] Set secure environment variables
- [ ] Enable CORS restrictions
- [ ] Add rate limiting
- [ ] Implement authentication
- [ ] Use production database
- [ ] Enable logging
- [ ] Set up monitoring
- [ ] Regular backups

## 🚨 Troubleshooting

### Build Fails
```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### Database Connection Issues
- Verify DATABASE_URL format
- Check firewall rules
- Ensure SSL/TLS if required
- Test connection locally

### Environment Variables Not Working
- Ensure `NEXT_PUBLIC_` prefix for client-side vars
- Restart deployment after adding vars
- Check variable names (case-sensitive)

## 📈 Performance Optimization

### Enable Caching
Add to `next.config.mjs`:
```javascript
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  compress: true,
  images: {
    domains: ['your-domain.com'],
  },
};
```

### Database Connection Pooling
Use PgBouncer or connection pooling service:
```env
DATABASE_URL="postgresql://user:pass@host:5432/db?pgbouncer=true"
```

### Enable CDN
Most platforms (Vercel, Netlify) automatically enable CDN for static assets.

## 🔍 Monitoring

### Vercel Analytics
Add to your project:
```bash
npm install @vercel/analytics
```

In `layout.tsx`:
```typescript
import { Analytics } from '@vercel/analytics/react';

export default function Layout({ children }) {
  return (
    <>
      {children}
      <Analytics />
    </>
  );
}
```

### Error Tracking
Consider integrating:
- Sentry
- LogRocket
- Bugsnag

## 🎯 Post-Deployment

1. **Test thoroughly**: Check all features work
2. **Monitor logs**: Watch for errors
3. **Check performance**: Use Lighthouse
4. **Set up alerts**: For downtime or errors
5. **Document**: Keep deployment notes

## 📝 Custom Domain

### Vercel
```bash
vercel domains add yourdomain.com
```

### Netlify
```bash
netlify domains:add yourdomain.com
```

Then configure DNS:
- Add A record or CNAME as instructed
- Wait for propagation (up to 48 hours)

## 🔄 Continuous Deployment

### GitHub Integration
1. Push code to GitHub
2. Connect repository to Vercel/Netlify
3. Enable automatic deployments
4. Every push to main = automatic deploy

### Git Workflow
```bash
git add .
git commit -m "your changes"
git push origin main
# Automatic deployment triggered!
```

## 🎉 Success!

Your AgentHub is now live and accessible to the world!

Next steps:
- Share your URL
- Monitor performance
- Gather feedback
- Iterate and improve

---

**Need help?** Check the troubleshooting section or open an issue on GitHub.

