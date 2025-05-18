<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from './components/layout/AppHeader.vue'
</script>

<template>
  <main>
    <AppHeader />
    <RouterView />
  </main>
</template>
