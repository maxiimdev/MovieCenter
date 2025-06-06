```vue
<script setup lang="ts">
const props = defineProps<{
  isLoading: boolean
}>()
</script>

<template>
  <div
    v-if="props.isLoading"
    class="fixed inset-0 bg-gray-900 bg-opacity-80 flex justify-center items-center z-50 transition-opacity duration-300 ease-in-out"
    :class="{ 'opacity-0': !props.isLoading, 'opacity-100': props.isLoading }"
  >
    <div class="relative flex flex-col items-center gap-4">
      <!-- Spinner -->
      <div class="relative">
        <div
          class="animate-spin rounded-full h-16 w-16 border-4 border-purple-200 opacity-70"
        ></div>
        <div
          class="animate-spin rounded-full h-16 w-16 border-4 border-pink-500 border-t-transparent absolute top-0 left-0 animate-pulse"
          style="animation-duration: 1.5s"
        ></div>
        <div
          class="animate-spin rounded-full h-12 w-12 border-3 border-blue-400 border-b-transparent absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          style="animation-direction: reverse; animation-duration: 0.8s"
        ></div>
      </div>
      <!-- Loading Text -->
      <div class="text-white text-lg font-semibold flex items-center gap-2">
        <span>Загрузка</span>
        <span class="animate-pulse">.</span>
        <span class="animate-pulse" style="animation-delay: 0.2s">.</span>
        <span class="animate-pulse" style="animation-delay: 0.4s">.</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Плавное появление и исчезновение */
.fixed {
  transition: opacity 0.3s ease-in-out;
}

/* Ускоряем анимацию спиннера для большей динамики */
.animate-spin {
  animation: spin 1.2s linear infinite;
}

/* Пульсация для текста и элементов */
.animate-pulse {
  animation: pulse 1.5s ease-in-out infinite;
}

/* Ключевые кадры для анимации спиннера */
@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* Ключевые кадры для пульсации */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
```