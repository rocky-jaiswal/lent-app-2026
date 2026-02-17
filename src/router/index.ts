import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/Home')
    },
    {
      path: '/notes/:day',
      name: 'notes',
      component: () => import('../views/Notes')
    },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})
