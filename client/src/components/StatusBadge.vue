<template>
  <span class="status-badge" :style="badgeStyle">{{ label }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ExpiryStatus } from '@/types'
import { EXPIRY_STATUS_MAP } from '@/types'

const props = defineProps<{
  status: ExpiryStatus
}>()

const info = computed(() => EXPIRY_STATUS_MAP[props.status])
const label = computed(() => info.value.label)
const badgeStyle = computed(() => ({
  color: info.value.color,
  backgroundColor: info.value.color + '18',
  borderColor: info.value.color + '40',
}))
</script>

<style scoped>
.status-badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid;
  white-space: nowrap;
}
</style>
