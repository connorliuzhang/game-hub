import { createRouter, createWebHistory } from 'vue-router'
import Login from '@/views/Login.vue'
import SignUp from '@/views/SignUp.vue'
import Settings from '@/views/Settings.vue'
import GameHub from '@/views/GameHub.vue'
import StickmanShowdown from '@/views/StickmanShowdown.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: GameHub,
    },
    {
      path: '/stickman-showdown',
      name: 'stickman-showdown',
      component: StickmanShowdown,
    },
    {
      path: '/signup',
      name: 'signup',
      component: SignUp,
    },
    {
      path: '/login',
      name: 'login',
      component: Login,
    },
    {
      path: '/settings',
      name: 'settings',
      component: Settings,
      meta: { requiresAuth: true }
    },
  ],
})

export default router
