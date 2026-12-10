import { createRouter, createWebHistory } from 'vue-router'
import type { Role } from '@/types/auth'
import { useAuthStore } from '../stores/auth';

declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean
    roles?: Role[]
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: "products", component: () => import('../views/ProductsView.vue') },
    { path: '/login', name: "login", component: () => import('../views/LoginView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

router.beforeEach((to) => {
  const auth = useAuthStore();

  if (to.name === "login" && auth.isLoggedIn) {
    return { name: "products" };
  }

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: "login", query: { redirect: to.fullPath } };
  }

  if (to.meta.roles && (!auth.role || !to.meta.roles.includes(auth.role))) {
    return { name: "products" };
  }
});

export default router