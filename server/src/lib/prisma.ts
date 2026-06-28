import { PrismaClient } from '@prisma/client'

// PrismaClient 单例 — 所有路由模块共用此实例
export const prisma = new PrismaClient()
