import { getAuth, onAuthStateChanged } from 'firebase/auth'
import {
  createRouter,
  createWebHistory,
  type NavigationGuardNext,
  type RouteLocationNormalized,
} from 'vue-router'

const checkAuth = (
  _to: RouteLocationNormalized,
  _from: RouteLocationNormalized,
  next: NavigationGuardNext,
) => {
  onAuthStateChanged(getAuth(), (user) => {
    if (user) {
      // Пользователь авторизован, разрешаем доступ к защищённым маршрутам
      next()
    } else {
      // Пользователь не авторизован, перенаправляем на /auth
      next('/auth')
    }
  })
}

const routes = [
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
    beforeEnter: checkAuth,
  },
  {
    path: '/collection',
    name: 'Collection',
    component: () => import('../views/CollectionView.vue'),
    beforeEnter: checkAuth,
  },

  {
    path: '/search',
    name: 'Search',
    component: () => import('../views/SearchView.vue'),
    beforeEnter: checkAuth,
  },
  {
    path: '/messages',
    name: 'Message',
    component: () => import('../views/MessageView.vue'),
    beforeEnter: checkAuth,
  },
  {
    path: '/auth',
    name: 'Auth',
    component: () => import('../views/AuthView.vue'),
  },

  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/ProfileView.vue'),
    beforeEnter: checkAuth,
  },
  {
    path: '/genre/:id',
    name: 'Genre',
    component: () => import('../views/GenreView.vue'),
    beforeEnter: checkAuth,
  },

]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
