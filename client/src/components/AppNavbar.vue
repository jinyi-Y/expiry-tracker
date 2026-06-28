<template>
  <header class="navbar">
    <div class="navbar__inner">
      <div class="navbar__left" @click="$router.push('/products')">
        <span class="navbar__logo">📅</span>
        <h1 class="navbar__title">保质期提醒</h1>
      </div>
      <div class="navbar__right">
        <el-button circle :icon="isDark ? 'Sunny' : 'Moon'" @click="themeStore.toggleTheme()" />
        <el-button @click="$router.push('/categories')">分类管理</el-button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useThemeStore } from '@/stores/theme'

const themeStore = useThemeStore()
const isDark = computed(() => themeStore.theme === 'dark')
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--bg-navbar);
  border-bottom: 1px solid var(--border-color);
  backdrop-filter: blur(8px);
}

.navbar__inner {
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--gap-md);
  height: 56px;
}

.navbar__left {
  display: flex;
  align-items: center;
  gap: var(--gap-sm);
  cursor: pointer;
  user-select: none;
}

.navbar__logo {
  font-size: 24px;
}

.navbar__title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.navbar__right {
  display: flex;
  align-items: center;
  gap: var(--gap-xs);
}
</style>
