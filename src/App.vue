<template>
  <div v-if="isLoading" class="flex justify-center items-center h-screen">
    <div class="loader">Загрузка...</div> <!-- Замени на компонент загрузки -->
  </div>
  
  <template v-else>
    <AppHeader />
    <RouterView />
  </template>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterView } from 'vue-router'
import AppHeader from './components/layout/AppHeader.vue'
import { useUserStore } from './stores/userStore'
import { onAuthChange } from './api/firebase'

const userStore = useUserStore()
const isLoading = ref(true)

onMounted(() => {
  // Слушаем изменения состояния аутентификации
  onAuthChange((user) => {
    if (user) {
      userStore.setUserId(user.uid)
    } else {
      userStore.setUserId('')
    }
    isLoading.value = false
  })
})
</script>