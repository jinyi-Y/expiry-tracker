import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

type ThemeMode = 'light' | 'dark'

export const useThemeStore = defineStore('theme', () => {
  // 从 localStorage 读取，若没有则跟随系统
  const saved = localStorage.getItem('theme') as ThemeMode | null
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const theme = ref<ThemeMode>(saved || (prefersDark ? 'dark' : 'light'))

  function applyTheme(mode: ThemeMode) {
    document.documentElement.classList.toggle('dark', mode === 'dark')
  }

  function setTheme(mode: ThemeMode) {
    theme.value = mode
    localStorage.setItem('theme', mode)
    applyTheme(mode)
  }

  function toggleTheme() {
    setTheme(theme.value === 'light' ? 'dark' : 'light')
  }

  // 初始化
  applyTheme(theme.value)

  // 监听系统主题变化
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
      const newMode = e.matches ? 'dark' : 'light'
      theme.value = newMode
      applyTheme(newMode)
    }
  })

  return { theme, setTheme, toggleTheme }
})
