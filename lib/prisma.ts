import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

function createPrismaClient() {
  const databaseUrl = process.env.DATABASE_URL;
  let finalUrl = databaseUrl;

  if (databaseUrl && !databaseUrl.includes('connection_limit')) {
    const limit = process.env.NODE_ENV === 'production' ? 3 : 5;
    finalUrl = databaseUrl.includes('?')
      ? `${databaseUrl}&connection_limit=${limit}&pool_timeout=20`
      : `${databaseUrl}?connection_limit=${limit}&pool_timeout=20`;
  }

  return new PrismaClient({
    datasources: finalUrl ? { db: { url: finalUrl } } : undefined,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });
}

export const prisma = globalForPrisma.prisma || createPrismaClient()

// ✅ เก็บ instance ไว้บน globalThis เสมอเพื่อป้องกัน connection pool เต็มใน Serverless
globalForPrisma.prisma = prisma