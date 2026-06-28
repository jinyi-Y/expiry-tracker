<template>
  <div class="stats-bar">
    <div class="stats-bar__item">
      <span class="stats-bar__num">{{ stats.totalCount }}</span>
      <span class="stats-bar__label">全部</span>
    </div>
    <div class="stats-bar__item" style="--accent: #F44336">
      <span class="stats-bar__num">{{ stats.expired }}</span>
      <span class="stats-bar__label">已过期</span>
    </div>
    <div class="stats-bar__item" style="--accent: #FF9800">
      <span class="stats-bar__num">{{ stats.critical + stats.warning }}</span>
      <span class="stats-bar__label">即将过期</span>
    </div>
    <div class="stats-bar__item" style="--accent: #4CAF50">
      <span class="stats-bar__num">{{ stats.safe }}</span>
      <span class="stats-bar__label">安全</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  stats: {
    totalCount: number
    expired: number
    critical: number
    warning: number
    caution: number
    safe: number
  }
}>()
</script>

<style scoped>
.stats-bar {
  display: flex;
  gap: var(--gap-sm);
  padding: var(--gap-md);
  background: var(--bg-card);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
}

.stats-bar__item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stats-bar__num {
  font-size: 22px;
  font-weight: 700;
  color: var(--accent, var(--text-primary));
}

.stats-bar__label {
  font-size: 12px;
  color: var(--text-secondary);
}
</style>
