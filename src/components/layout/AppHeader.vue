<script setup lang="ts">
import { ref } from 'vue'

import { useUserStore } from '@/stores/userStore'

const userStore = useUserStore()

interface IMenu {
  label: string
  icon: string // Класс PrimeIcons
  path: string
  class?: string
}

const itemsLeft = ref<IMenu[]>([
  { label: 'О нас', icon: 'pi pi-about', path: '/' },
  { label: 'Коллекция', icon: 'pi pi-list', path: '/collection' },
])

const itemsRight = ref<IMenu[]>([
  { label: 'Поиск', icon: 'pi pi-search', path: '/search' },
  { label: '', icon: 'pi pi-comments', path: '/messages', class: 'scale-150' },
  { label: '', icon: 'pi pi-user', path: '/profile', class: 'scale-150' },
])
</script>

<template>
  <header class="bg-gray-900 text-white py-10 shadow-md text-xl" v-if="userStore.userId">
    <nav class="container mx-5 flex items-center justify-between">
      <!-- Левая часть: 3 ссылки -->
      <ul class="flex gap-10">
        <li v-for="(itemL, i) in itemsLeft" :key="i">
          <router-link
            :to="itemL.path"
            class="flex items-center gap-2 hover:text-blue-400 transition-colors"
            :aria-label="itemL.label"
          >
            <i :class="itemL.icon"></i>
            <span>{{ itemL.label }}</span>
          </router-link>
        </li>
      </ul>

      <!-- Логотип по центру -->
      <div class="absolute left-1/2 transform -translate-x-1/2">
        <router-link to="/home">
          <h1 class="text-4xl">MovieCenter</h1>
        </router-link>
      </div>

      <!-- Правая часть: 3 ссылки -->
      <ul class="flex gap-10 -mr-20">
        <li v-for="(itemR, i) in itemsRight" :key="i" :class="itemR.class">
          <router-link
            :to="itemR.path"
            class="flex gap-2 items-center hover:text-blue-400 transition-colors"
            :aria-label="itemR.label"
          >
            <i :class="itemR.icon"></i>
            <span>{{ itemR.label }}</span>
          </router-link>
        </li>
      </ul>
    </nav>
  </header>
</template>
