import { Router, Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { validate } from '../middleware/validate'
import { productCreateSchema, productUpdateSchema } from '../validators/product'
import dayjs from 'dayjs'

export const productRouter = Router()

// ===========================
// GET /api/products — 获取商品列表（分页 + 搜索 + 筛选 + 统计）
// ===========================
productRouter.get('/', async (req: Request, res: Response) => {
  try {
    const {
      search = '',
      category = '',
      status = 'all',
      sort = 'expiryDate',
      order = 'asc',
      page = '1',
      pageSize = '12',
    } = req.query as Record<string, string>

    const pageNum = Math.max(1, parseInt(page))
    const size = Math.max(1, Math.min(100, parseInt(pageSize)))
    const skip = (pageNum - 1) * size
    const now = dayjs().startOf('day').toDate()

    // 构建 WHERE 条件
    const where: any = {}

    // 搜索：按名称或备注
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { notes: { contains: search } },
      ]
    }

    // 分类筛选
    if (category) {
      where.category = category
    }

    // 过期状态筛选
    if (status !== 'all') {
      const nowDate = dayjs().startOf('day')
      switch (status) {
        case 'expired':
          where.expiryDate = { lt: nowDate.toDate() }
          break
        case 'critical':
          where.expiryDate = {
            gte: nowDate.toDate(),
            lte: nowDate.add(3, 'day').toDate(),
          }
          break
        case 'warning':
          where.expiryDate = {
            gt: nowDate.add(3, 'day').toDate(),
            lte: nowDate.add(7, 'day').toDate(),
          }
          break
        case 'caution':
          where.expiryDate = {
            gt: nowDate.add(7, 'day').toDate(),
            lte: nowDate.add(30, 'day').toDate(),
          }
          break
        case 'safe':
          where.expiryDate = { gt: nowDate.add(30, 'day').toDate() }
          break
      }
    }

    // 排序
    const allowedSorts = ['expiryDate', 'name', 'createdAt', 'productionDate']
    const sortField = allowedSorts.includes(sort) ? sort : 'expiryDate'
    const sortOrder = order === 'desc' ? 'desc' : 'asc'

    // 分类标签数量条件（仅搜索，不受分类/状态筛选影响）
    const statsWhere: any = {}
    if (search) {
      statsWhere.OR = [
        { name: { contains: search } },
        { notes: { contains: search } },
      ]
    }

    // 状态下拉数量条件（搜索 + 分类，供状态下拉联动分类筛选）
    const statusWhere: any = { ...statsWhere }
    if (category) {
      statusWhere.category = category
    }

    // 分类标签用 statsWhere（仅搜索），状态下拉用 statusWhere（搜索 + 分类）
    const withStats = (extra: any) => ({ ...statsWhere, ...extra })
    const withStatus = (extra: any) => ({ ...statusWhere, ...extra })

    // 并行查询：数据 + 总数 + 各状态统计
    const [products, total, categoryCountsResult, ...statusCounts] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { [sortField]: sortOrder },
        skip,
        take: size,
      }),
      prisma.product.count({ where }),
      // 所有分类的商品计数
      prisma.product.groupBy({
        by: ['category'],
        where: statsWhere,
        _count: { id: true },
        orderBy: { category: 'asc' },
      }),
      // expired
      prisma.product.count({ where: withStatus({ expiryDate: { lt: now } }) }),
      // critical
      prisma.product.count({
        where: withStatus({
          expiryDate: { gte: now, lte: dayjs().add(3, 'day').toDate() },
        }),
      }),
      // warning
      prisma.product.count({
        where: withStatus({
          expiryDate: {
            gt: dayjs().add(3, 'day').toDate(),
            lte: dayjs().add(7, 'day').toDate(),
          },
        }),
      }),
      // caution
      prisma.product.count({
        where: withStatus({
          expiryDate: {
            gt: dayjs().add(7, 'day').toDate(),
            lte: dayjs().add(30, 'day').toDate(),
          },
        }),
      }),
      // safe
      prisma.product.count({
        where: withStatus({ expiryDate: { gt: dayjs().add(30, 'day').toDate() } }),
      }),
    ])

    // 构建分类计数对象
    const categoryCounts: Record<string, number> = {}
    for (const item of categoryCountsResult) {
      const key = item.category || '未分类'
      categoryCounts[key] = item._count.id
    }

    const [expiredCount, criticalCount, warningCount, cautionCount, safeCount] = statusCounts as number[]
    const totalCount = expiredCount + criticalCount + warningCount + cautionCount + safeCount

    res.json({
      success: true,
      data: products,
      total,
      page: pageNum,
      pageSize: size,
      totalPages: Math.ceil(total / size),
      statistics: {
        totalCount,
        categoryCounts,
        expiryFilterCounts: {
          all: totalCount,
          expired: expiredCount,
          critical: criticalCount,
          warning: warningCount,
          caution: cautionCount,
          safe: safeCount,
        },
      },
    })
  } catch (err: any) {
    console.error('[products] 查询列表失败:', err.message)
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '查询商品列表失败' },
    })
  }
})

// ===========================
// GET /api/products/reminders/upcoming — 即将过期提醒
// 注意：此路由必须在 /:id 之前注册，否则 "reminders" 会被当作 :id
// ===========================
productRouter.get('/reminders/upcoming', async (_req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      where: { expiryDate: { gte: dayjs().startOf('day').toDate() } },
      orderBy: { expiryDate: 'asc' },
    })

    // 筛选 reminderDays 匹配剩余天数的商品
    const now = dayjs()
    const upcoming = products.filter((p) => {
      const remaining = dayjs(p.expiryDate).diff(now, 'day')
      if (remaining < 0) return false
      const days = p.reminderDays.split(',').map(Number)
      return days.includes(remaining)
    })

    res.json({ success: true, data: upcoming })
  } catch (err: any) {
    console.error('[products] 提醒查询失败:', err.message)
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '查询提醒失败' },
    })
  }
})

// ===========================
// GET /api/products/:id — 获取单个商品
// ===========================
productRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id)
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_ID', message: '无效的商品 ID' },
      })
      return
    }

    const product = await prisma.product.findUnique({ where: { id } })

    if (!product) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '商品不存在' },
      })
      return
    }

    res.json({ success: true, data: product })
  } catch (err: any) {
    console.error('[products] 查询单个商品失败:', err.message)
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '查询商品失败' },
    })
  }
})

// ===========================
// POST /api/products — 添加商品
// ===========================
productRouter.post('/', validate(productCreateSchema), async (req: Request, res: Response) => {
  try {
    const { name, category, productionDate, expiryDate, reminderDays, notes } = req.body

    // 计算保质期天数
    const production = dayjs(productionDate)
    const expiry = dayjs(expiryDate)
    const shelfLifeDays = expiry.diff(production, 'day')

    const product = await prisma.product.create({
      data: {
        name,
        category: category || '',
        productionDate: production.toDate(),
        expiryDate: expiry.toDate(),
        shelfLifeDays,
        reminderDays: reminderDays || '30,7,3,1',
        notes: notes || '',
      },
    })

    res.status(201).json({
      success: true,
      data: product,
      message: '添加成功',
    })
  } catch (err: any) {
    console.error('[products] 添加商品失败:', err.message)
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '添加商品失败' },
    })
  }
})

// ===========================
// PUT /api/products/:id — 更新商品
// ===========================
productRouter.put('/:id', validate(productUpdateSchema), async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id)
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_ID', message: '无效的商品 ID' },
      })
      return
    }

    const existing = await prisma.product.findUnique({ where: { id } })
    if (!existing) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '商品不存在' },
      })
      return
    }

    const updateData: any = { ...req.body }

    // 如果更新了日期，重新计算保质期天数
    if (updateData.productionDate || updateData.expiryDate) {
      const prodDate = updateData.productionDate || dayjs(existing.productionDate).format('YYYY-MM-DD')
      const expDate = updateData.expiryDate || dayjs(existing.expiryDate).format('YYYY-MM-DD')
      updateData.shelfLifeDays = dayjs(expDate).diff(dayjs(prodDate), 'day')
    }

    // 转换日期字符串为 Date
    if (updateData.productionDate) {
      updateData.productionDate = dayjs(updateData.productionDate).toDate()
    }
    if (updateData.expiryDate) {
      updateData.expiryDate = dayjs(updateData.expiryDate).toDate()
    }

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
    })

    res.json({
      success: true,
      data: product,
      message: '更新成功',
    })
  } catch (err: any) {
    console.error('[products] 更新商品失败:', err.message)
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '更新商品失败' },
    })
  }
})

// ===========================
// DELETE /api/products/:id — 删除商品
// ===========================
productRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id)
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_ID', message: '无效的商品 ID' },
      })
      return
    }

    const existing = await prisma.product.findUnique({ where: { id } })
    if (!existing) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '商品不存在' },
      })
      return
    }

    await prisma.product.delete({ where: { id } })

    res.json({ success: true, data: null, message: '删除成功' })
  } catch (err: any) {
    console.error('[products] 删除商品失败:', err.message)
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '删除商品失败' },
    })
  }
})
