import { Router, Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { validate } from '../middleware/validate'
import { categoryCreateSchema, categoryColorSchema } from '../validators/category'

export const categoryRouter = Router()

// ===========================
// GET /api/categories — 获取分类列表（按名称升序）
// ===========================
categoryRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    })

    res.json({
      success: true,
      data: categories,
      message: '查询成功',
    })
  } catch (err: any) {
    console.error('[categories] 查询列表失败:', err.message)
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '查询分类列表失败' },
    })
  }
})

// ===========================
// POST /api/categories — 添加分类
// ===========================
categoryRouter.post('/', validate(categoryCreateSchema), async (req: Request, res: Response) => {
  try {
    const { name, color } = req.body

    // 检查重名
    const existing = await prisma.category.findUnique({ where: { name } })
    if (existing) {
      res.status(409).json({
        success: false,
        error: { code: 'DUPLICATE_NAME', message: '分类名称已存在' },
      })
      return
    }

    const category = await prisma.category.create({
      data: { name, color: color || '#4CAF50' },
    })

    res.status(201).json({
      success: true,
      data: category,
      message: '添加成功',
    })
  } catch (err: any) {
    console.error('[categories] 添加分类失败:', err.message)
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '添加分类失败' },
    })
  }
})

// ===========================
// PUT /api/categories/:id/color — 更新分类颜色
// ===========================
categoryRouter.put('/:id/color', validate(categoryColorSchema), async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id)
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_ID', message: '无效的分类 ID' },
      })
      return
    }

    const existing = await prisma.category.findUnique({ where: { id } })
    if (!existing) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '分类不存在' },
      })
      return
    }

    const { color } = req.body
    const category = await prisma.category.update({
      where: { id },
      data: { color },
    })

    res.json({
      success: true,
      data: category,
      message: '更新成功',
    })
  } catch (err: any) {
    console.error('[categories] 更新颜色失败:', err.message)
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '更新分类颜色失败' },
    })
  }
})

// ===========================
// DELETE /api/categories/:id — 删除分类（关联商品 category 置空）
// ===========================
categoryRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id)
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_ID', message: '无效的分类 ID' },
      })
      return
    }

    const category = await prisma.category.findUnique({ where: { id } })
    if (!category) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '分类不存在' },
      })
      return
    }

    // 事务：删除分类 + 将关联商品的 category 字段置空
    const [, deleted] = await prisma.$transaction([
      prisma.product.updateMany({
        where: { category: category.name },
        data: { category: '' },
      }),
      prisma.category.delete({ where: { id } }),
    ])

    res.json({
      success: true,
      data: null,
      message: `已删除分类"${deleted.name}"，关联商品已取消分类`,
    })
  } catch (err: any) {
    console.error('[categories] 删除分类失败:', err.message)
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '删除分类失败' },
    })
  }
})
