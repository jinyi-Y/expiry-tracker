import { Router, Request, Response } from 'express'
import { prisma } from '../lib/prisma'

export const preferenceRouter = Router()

// ===========================
// GET /api/preferences/:key — 获取偏好值
// ===========================
preferenceRouter.get('/:key', async (req: Request, res: Response) => {
  try {
    const key = req.params.key
    const pref = await prisma.preference.findUnique({ where: { keyName: key } })

    res.json({
      success: true,
      data: { key, value: pref?.keyValue ?? null },
    })
  } catch (err: any) {
    console.error('[preferences] 获取偏好失败:', err.message)
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '获取偏好失败' },
    })
  }
})

// ===========================
// PUT /api/preferences/:key — 保存偏好值（upsert）
// ===========================
preferenceRouter.put('/:key', async (req: Request, res: Response) => {
  try {
    const key = req.params.key
    const { value } = req.body

    if (typeof value !== 'string') {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'value 必须为字符串' },
      })
      return
    }

    const pref = await prisma.preference.upsert({
      where: { keyName: key },
      update: { keyValue: value },
      create: { keyName: key, keyValue: value },
    })

    res.json({
      success: true,
      data: { key: pref.keyName, value: pref.keyValue },
      message: '保存成功',
    })
  } catch (err: any) {
    console.error('[preferences] 保存偏好失败:', err.message)
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '保存偏好失败' },
    })
  }
})
