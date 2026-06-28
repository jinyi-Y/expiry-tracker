import { z } from 'zod'

// 商品创建校验
export const productCreateSchema = z
  .object({
    name: z.string().min(1, '商品名称不能为空').max(50, '商品名称最多 50 字符'),
    category: z.string().max(50).optional().default(''),
    productionDate: z
      .string()
      .refine((d) => !isNaN(Date.parse(d)), '无效的生产日期'),
    expiryDate: z
      .string()
      .refine((d) => !isNaN(Date.parse(d)), '无效的过期日期'),
    reminderDays: z
      .string()
      .regex(/^(\d+)(,\d+)*$/, '提醒天数格式无效，需为逗号分隔的数字，如 "30,7,3,1"')
      .optional()
      .default('30,7,3,1'),
    notes: z.string().max(500, '备注最多 500 字符').optional().default(''),
  })
  .refine(
    (data) => {
      const prod = new Date(data.productionDate)
      const expiry = new Date(data.expiryDate)
      return expiry > prod
    },
    {
      message: '过期日期必须晚于生产日期',
      path: ['expiryDate'],
    },
  )
  .refine(
    (data) => {
      const prod = new Date(data.productionDate)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return prod <= today
    },
    {
      message: '生产日期不能晚于今天',
      path: ['productionDate'],
    },
  )

// 商品更新校验（所有字段可选）
export const productUpdateSchema = z
  .object({
    name: z.string().min(1, '商品名称不能为空').max(50, '商品名称最多 50 字符').optional(),
    category: z.string().max(50).optional(),
    productionDate: z
      .string()
      .refine((d) => !isNaN(Date.parse(d)), '无效的生产日期')
      .optional(),
    expiryDate: z
      .string()
      .refine((d) => !isNaN(Date.parse(d)), '无效的过期日期')
      .optional(),
    reminderDays: z
      .string()
      .regex(/^(\d+)(,\d+)*$/, '提醒天数格式无效')
      .optional(),
    notes: z.string().max(500, '备注最多 500 字符').optional(),
  })
  .refine(
    (data) => {
      if (!data.productionDate || !data.expiryDate) return true
      return new Date(data.expiryDate) > new Date(data.productionDate)
    },
    {
      message: '过期日期必须晚于生产日期',
      path: ['expiryDate'],
    },
  )

export type ProductCreateInput = z.infer<typeof productCreateSchema>
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>
