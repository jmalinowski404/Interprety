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
    { path: "/manage/products",
      name: "manage-products",
      component: () => import("../views/ProductManageView.vue"),
      meta: { requiresAuth: true, roles: ["PRACOWNIK"] },
    },
    { path: "/manage/products/new",
      name: "product-new",
      component: () => import("../views/ProductFormView.vue"),
      meta: { requiresAuth: true, roles: ["PRACOWNIK"] },
    },
    { path: "/manage/products/:id/edit",
      name: "product-edit",
      component: () => import("../views/ProductFormView.vue"),
      meta: { requiresAuth: true, roles: ["PRACOWNIK"] },
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
    { path: "/cart",
      name: "cart",
      component: () => import("../views/CartView.vue"),
      meta: { requiresAuth: true, roles: ["KLIENT"] },
    },
    { path: "/orders",
      name: "orders",
      component: () => import("../views/OrdersView.vue"),
      meta: { requiresAuth: true },
    },
    { path: "/orders/:id",
      name: "order-detail",
      component: () => import("../views/OrderDetailView.vue"),
      meta: { requiresAuth: true },
    },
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