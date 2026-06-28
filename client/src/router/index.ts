import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Splash',
    component: () => import('@/views/SplashPage.vue'),
    meta: { title: '启动页' },
  },
  {
    path: '/products',
    name: 'ProductList',
    component: () => import('@/views/ProductListPage.vue'),
    meta: { title: '商品列表' },
  },
  {
    path: '/products/add',
    name: 'AddProduct',
    component: () => import('@/views/AddProductPage.vue'),
    meta: { title: '添加商品' },
  },
  {
    path: '/products/:id',
    name: 'ProductDetail',
    component: () => import('@/views/ProductDetailPage.vue'),
    meta: { title: '商品详情' },
  },
  {
    path: '/products/:id/edit',
    name: 'EditProduct',
    component: () => import('@/views/EditProductPage.vue'),
    meta: { title: '编辑商品' },
  },
  {
    path: '/categories',
    name: 'CategoryManage',
    component: () => import('@/views/CategoryManagePage.vue'),
    meta: { title: '分类管理' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 页面标题守卫
router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} - 保质期提醒` : '保质期提醒'
})

export default router
