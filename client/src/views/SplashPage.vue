<template>
  <div class="splash">
    <div class="splash__content">
      <div class="splash__logo-wrap">
        <span class="splash__logo">📅</span>
      </div>
      <h1 class="splash__title">保质期提醒</h1>
      <p class="splash__subtitle">轻松管理您的商品保质期</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

onMounted(() => {
  // 2 秒后跳转至商品列表
  setTimeout(() => {
    router.replace('/products')
  }, 2000)
})
</script>

<style scoped>
.splash {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #A5D6A7 0%, #4CAF50 40%, #2E7D32 100%);
}

/* 深色模式 */
html.dark .splash {
  background: linear-gradient(135deg, #1565C0 0%, #0D47A1 40%, #1A237E 100%);
}

.splash__content {
  text-align: center;
  color: #fff;
  animation: splash-fade-in 0.8s ease-out;
}

.splash__logo-wrap {
  width: 120px;
  height: 120px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: splash-scale 0.8s ease-out;
}

.splash__logo {
  font-size: 72px;
  line-height: 1;
}

.splash__title {
  font-size: 32px;
  font-weight: 700;
  letter-spacing: 2px;
  margin: 0;
}

.splash__subtitle {
  margin-top: 10px;
  font-size: 16px;
  opacity: 0.85;
  font-weight: 400;
}

@keyframes splash-fade-in {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes splash-scale {
  from {
    transform: scale(0.8);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
