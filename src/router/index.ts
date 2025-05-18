import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/about',
    },
    {
      path: '/about',
      name: 'About',
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/home',
      name: 'Home',
      component: () => import('../views/HomeView.vue'),
    },
    {
      path: '/favorites',
      name: 'Favorites',
      component: () => import('../views/FavoritesView.vue'),
    },
    {
      path: '/watched',
      name: 'Watched',
      component: () => import('../views/WatchedView.vue'),
    },
    {
      path: '/search',
      name: 'Search',
      component: () => import('../views/SearchView.vue'),
    },
    {
      path: '/messages',
      name: 'Message',
      component: () => import('../views/MessageView.vue'),
    },
    {
      path: '/auth',
      name: 'Auth',
      component: () => import('../views/AuthView.vue'),
    },
    {
      path: '/favorites/:id',
      name: 'FavoritesId',
      component: () => import('../views/IdFavoritesView.vue'),
    },
    {
      path: '/watched/:id',
      name: 'watchedId',
      component: () => import('../views/IdWatchedView.vue'),
    },
  ],
})

export default router
