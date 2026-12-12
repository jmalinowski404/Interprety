<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useAuthStore } from './stores/auth';
import { useCartStore } from './stores/cart';

  const auth = useAuthStore();
  const router = useRouter();
  const cart = useCartStore();

  function logout() {
    auth.logout();
    router.push({ name: 'login' });
  }
</script>

<template>
  <nav class="navbar navbar-expand-md navbar-dark bg-dark">
    <div class="container">
      <RouterLink class="navbar-brand" to="/">Sklep</RouterLink>
      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#menu"
        aria-controls="menu"
        aria-expanded="false"
        aria-label="Przełącz menu"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div id="menu" class="collapse navbar-collapse">
        <ul class="navbar-nav me-auto">
          <li class="nav-item">
            <RouterLink class="nav-link" to="/">Produkty</RouterLink>
          </li>
          <li v-if="auth.isWorker" class="nav-item">
            <RouterLink class="nav-link" to="/manage/products">Zarządzanie produktami</RouterLink>
          </li>
          <li v-if="auth.isClient" class="nav-item">
            <RouterLink class="nav-link" to="/cart">
              Koszyk <span class="badge text-bg-secondary">{{ cart.totalCount }}</span>
            </RouterLink>
          </li>
          <li v-if="auth.isLoggedIn" class="nav-item">
            <RouterLink class="nav-link" to="/orders">Zamówienia</RouterLink>
          </li>
        </ul>

        <div class="d-flex align-items-center gap-2 text-light">
          <template v-if="auth.isLoggedIn">
            <span>{{ auth.user?.login }} ({{ auth.role }})</span>
            <button class="btn btn-outline-light btn-sm" @click="logout">Wyloguj</button>
          </template>
          <RouterLink v-else class="btn btn-outline-light btn-sm" to="/login">Zaloguj</RouterLink>
        </div>
      </div>
    </div>
  </nav>

  <main class="container py-4">
    <RouterView />
  </main>
</template>
