<template>
  <button class="fab" @click="$emit('click')" title="添加商品">
    <span class="fab__icon">+</span>
  </button>
</template>

<script setup lang="ts">
defineEmits<{
  click: []
}>()
</script>

<style scoped>
.fab {
  position: fixed;
  bottom: 28px;
  right: calc((100vw - 900px) / 2 + 24px);
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: none;
  background: var(--color-primary);
  color: #fff;
  font-size: 28px;
  cursor: pointer;
  box-shadow: var(--shadow-float);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  transition: transform 0.2s, background 0.2s;
}
.fab:hover {
  transform: scale(1.1);
  background: var(--color-primary-dark);
}
.fab:active {
  transform: scale(0.95);
}

@media (max-width: 948px) {
  .fab {
    right: 24px;
  }
}
</style>
