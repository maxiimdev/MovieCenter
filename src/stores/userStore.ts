import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const userId = ref<string>('')
  
  const isAuthenticated = computed(() => !!userId.value)
  
  function setUserId(id: string) {
    userId.value = id
  }
  
  return {
    userId,
    isAuthenticated,
    setUserId
  }
})