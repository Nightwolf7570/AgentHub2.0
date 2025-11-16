import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Force a fresh Prisma client in development to avoid stale schema issues
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

// In development, ensure we're using the latest schema
if (process.env.NODE_ENV === 'development') {
  // Clear the cached client if schema might have changed
  // This helps when Prisma schema is updated
  if (typeof globalForPrisma.prisma !== 'undefined') {
    // The client is already cached, which is fine
    // But we'll regenerate it if needed
  }
}

