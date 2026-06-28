import { PrismaClient } from '@prisma/client'
import dayjs from 'dayjs'

const prisma = new PrismaClient()

// ========================
// 15 个默认分类
// ========================
const categories = [
  { name: '食品', color: '#F44336' },
  { name: '饮料', color: '#2196F3' },
  { name: '药品', color: '#4CAF50' },
  { name: '化妆品', color: '#E91E63' },
  { name: '生活用品', color: '#FF9800' },
  { name: '乳制品', color: '#009688' },
  { name: '调味品', color: '#673AB7' },
  { name: '粮油米面', color: '#795548' },
  { name: '零食', color: '#FFC107' },
  { name: '水果蔬菜', color: '#8BC34A' },
  { name: '肉禽蛋', color: '#E53935' },
  { name: '水产海鲜', color: '#00BCD4' },
  { name: '保健品', color: '#9C27B0' },
  { name: '厨卫用品', color: '#607D8B' },
  { name: '宠物用品', color: '#CDDC39' },
]

// ========================
// 示例商品（基于今天 2026-06-26 计算过期日）
// ========================
const today = dayjs()

interface ProductSeed {
  name: string
  category: string
  productionDate: Date
  expiryDate: Date
  shelfLifeDays: number
  reminderDays: string
  notes: string
}

const products: ProductSeed[] = [
  // ---- expired（已过期，< 0 天）----
  {
    name: '过期牛奶',
    category: '乳制品',
    productionDate: today.subtract(20, 'day').toDate(),
    expiryDate: today.subtract(5, 'day').toDate(),
    shelfLifeDays: 15,
    reminderDays: '7,3,1',
    notes: '已过期 5 天，请勿饮用',
  },
  {
    name: '过期面包',
    category: '食品',
    productionDate: today.subtract(10, 'day').toDate(),
    expiryDate: today.subtract(3, 'day').toDate(),
    shelfLifeDays: 7,
    reminderDays: '3,1',
    notes: '已过期 3 天',
  },
  {
    name: '过期维生素片',
    category: '保健品',
    productionDate: today.subtract(400, 'day').toDate(),
    expiryDate: today.subtract(30, 'day').toDate(),
    shelfLifeDays: 370,
    reminderDays: '30,7',
    notes: '已过期一个月',
  },
  {
    name: '过期洗发水',
    category: '生活用品',
    productionDate: today.subtract(1100, 'day').toDate(),
    expiryDate: today.subtract(60, 'day').toDate(),
    shelfLifeDays: 1040,
    reminderDays: '30,7',
    notes: '',
  },

  // ---- critical（≤ 3 天，紧急）----
  {
    name: '鲜牛奶',
    category: '乳制品',
    productionDate: today.subtract(5, 'day').toDate(),
    expiryDate: today.add(1, 'day').toDate(),
    shelfLifeDays: 6,
    reminderDays: '3,1',
    notes: '明天过期，尽快饮用！',
  },
  {
    name: '鸡蛋',
    category: '肉禽蛋',
    productionDate: today.subtract(27, 'day').toDate(),
    expiryDate: today.add(2, 'day').toDate(),
    shelfLifeDays: 29,
    reminderDays: '7,3,1',
    notes: '2 天后过期',
  },
  {
    name: '豆腐',
    category: '食品',
    productionDate: today.subtract(3, 'day').toDate(),
    expiryDate: today.toDate(),
    shelfLifeDays: 3,
    reminderDays: '1',
    notes: '今天到期',
  },
  {
    name: '草莓',
    category: '水果蔬菜',
    productionDate: today.subtract(2, 'day').toDate(),
    expiryDate: today.add(3, 'day').toDate(),
    shelfLifeDays: 5,
    reminderDays: '3,1',
    notes: '',
  },

  // ---- warning（≤ 7 天，警告）----
  {
    name: '酸奶',
    category: '乳制品',
    productionDate: today.subtract(10, 'day').toDate(),
    expiryDate: today.add(5, 'day').toDate(),
    shelfLifeDays: 15,
    reminderDays: '7,3,1',
    notes: '5 天后过期',
  },
  {
    name: '切片面包',
    category: '食品',
    productionDate: today.subtract(2, 'day').toDate(),
    expiryDate: today.add(6, 'day').toDate(),
    shelfLifeDays: 8,
    reminderDays: '7,3,1',
    notes: '',
  },
  {
    name: '虾仁',
    category: '水产海鲜',
    productionDate: today.subtract(8, 'day').toDate(),
    expiryDate: today.add(4, 'day').toDate(),
    shelfLifeDays: 12,
    reminderDays: '7,3,1',
    notes: '冷冻保存',
  },

  // ---- caution（≤ 30 天，注意）----
  {
    name: '薯片',
    category: '零食',
    productionDate: today.subtract(150, 'day').toDate(),
    expiryDate: today.add(20, 'day').toDate(),
    shelfLifeDays: 170,
    reminderDays: '30,7,3,1',
    notes: '原味薯片',
  },
  {
    name: '方便面',
    category: '食品',
    productionDate: today.subtract(160, 'day').toDate(),
    expiryDate: today.add(25, 'day').toDate(),
    shelfLifeDays: 185,
    reminderDays: '30,7,3,1',
    notes: '红烧牛肉味',
  },
  {
    name: '酱油',
    category: '调味品',
    productionDate: today.subtract(160, 'day').toDate(),
    expiryDate: today.add(15, 'day').toDate(),
    shelfLifeDays: 175,
    reminderDays: '30,7,3,1',
    notes: '',
  },
  {
    name: '大米',
    category: '粮油米面',
    productionDate: today.subtract(80, 'day').toDate(),
    expiryDate: today.add(12, 'day').toDate(),
    shelfLifeDays: 92,
    reminderDays: '30,7,3,1',
    notes: '5kg 装',
  },

  // ---- safe（> 30 天，安全）----
  {
    name: '矿泉水',
    category: '饮料',
    productionDate: today.subtract(30, 'day').toDate(),
    expiryDate: today.add(335, 'day').toDate(),
    shelfLifeDays: 365,
    reminderDays: '30,7,3,1',
    notes: '24 瓶装',
  },
  {
    name: '橄榄油',
    category: '调味品',
    productionDate: today.subtract(60, 'day').toDate(),
    expiryDate: today.add(480, 'day').toDate(),
    shelfLifeDays: 540,
    reminderDays: '30,7,3,1',
    notes: '特级初榨',
  },
  {
    name: '感冒药',
    category: '药品',
    productionDate: today.subtract(180, 'day').toDate(),
    expiryDate: today.add(550, 'day').toDate(),
    shelfLifeDays: 730,
    reminderDays: '30,7',
    notes: '保质期 2 年',
  },
  {
    name: '猫粮',
    category: '宠物用品',
    productionDate: today.subtract(90, 'day').toDate(),
    expiryDate: today.add(275, 'day').toDate(),
    shelfLifeDays: 365,
    reminderDays: '30,7,3,1',
    notes: '1.5kg 装',
  },
  {
    name: '洗洁精',
    category: '厨卫用品',
    productionDate: today.subtract(200, 'day').toDate(),
    expiryDate: today.add(530, 'day').toDate(),
    shelfLifeDays: 730,
    reminderDays: '30,7',
    notes: '',
  },
  {
    name: '面霜',
    category: '化妆品',
    productionDate: today.subtract(300, 'day').toDate(),
    expiryDate: today.add(65, 'day').toDate(),
    shelfLifeDays: 365,
    reminderDays: '30,7,3,1',
    notes: '',
  },
  {
    name: '牛肉干',
    category: '零食',
    productionDate: today.subtract(50, 'day').toDate(),
    expiryDate: today.add(130, 'day').toDate(),
    shelfLifeDays: 180,
    reminderDays: '30,7,3,1',
    notes: '五香味 250g',
  },
]

async function main() {
  console.log('[seed] 开始填充种子数据...')

  // 插入分类（upsert by name）
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { name: cat.name },
      update: { color: cat.color },
      create: cat,
    })
  }
  console.log(`[seed] 已插入/更新 ${categories.length} 个分类`)

  // 插入商品（upsert by name + productionDate 组合去重）
  for (const prod of products) {
    // 查找是否已存在同名同生产日期的商品
    const existing = await prisma.product.findFirst({
      where: {
        name: prod.name,
        productionDate: prod.productionDate,
      },
    })

    if (!existing) {
      await prisma.product.create({ data: prod })
    }
  }
  console.log(`[seed] 已插入 ${products.length} 条示例商品`)

  // 统计各状态数量
  const now = new Date()
  const expired = await prisma.product.count({ where: { expiryDate: { lt: now } } })
  const critical = await prisma.product.count({
    where: { expiryDate: { gte: now, lte: dayjs().add(3, 'day').toDate() } },
  })
  const warning = await prisma.product.count({
    where: {
      expiryDate: {
        gt: dayjs().add(3, 'day').toDate(),
        lte: dayjs().add(7, 'day').toDate(),
      },
    },
  })
  const caution = await prisma.product.count({
    where: {
      expiryDate: {
        gt: dayjs().add(7, 'day').toDate(),
        lte: dayjs().add(30, 'day').toDate(),
      },
    },
  })
  const safe = await prisma.product.count({
    where: { expiryDate: { gt: dayjs().add(30, 'day').toDate() } },
  })

  console.log('[seed] 状态分布:')
  console.log(`  已过期(expired): ${expired}`)
  console.log(`  紧急(critical): ${critical}`)
  console.log(`  警告(warning):  ${warning}`)
  console.log(`  注意(caution):  ${caution}`)
  console.log(`  安全(safe):     ${safe}`)
  console.log('[seed] 种子数据填充完成!')
}

main()
  .catch((e) => {
    console.error('[seed] 填充失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
