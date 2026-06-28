import { z } from 'zod'

// 分类创建校验
export const categoryCreateSchema = z.object({
  name: z.string().min(1, '分类名称不能为空').max(50, '分类名称最多 50 字符'),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, '颜色格式无效，需为 #RRGGBB')
    .optional()
    .default('#4CAF50'),
})

// 分类颜色更新校验
export const categoryColorSchema = z.object({
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, '颜色格式无效，需为 #RRGGBB'),
})

export type CategoryCreateInput = z.infer<typeof categoryCreateSchema>
export type CategoryColorInput = z.infer<typeof categoryColorSchema>
