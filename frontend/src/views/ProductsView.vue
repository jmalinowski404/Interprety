<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { getCategories } from "../api/categories";
import { ApiError } from "../api/client";
import { getProducts } from "../api/products";
import { useAuthStore } from "../stores/auth";
import { useCartStore } from "../stores/cart";
import type { Category, Product } from "../types/product";
import { formatPrice, htmlToText } from "../utils/format";

const auth = useAuthStore();
const cart = useCartStore();

const products = ref<Product[]>([]);
const categories = ref<Category[]>([]);
const loading = ref(true);
const error = ref("");

const nameFilter = ref("");
const categoryFilter = ref("");
const lastAdded = ref("");
let addedTimer: number | undefined;

const categoryName = (id: string) => categories.value.find((c) => c._id === id)?.name ?? "—";

const filtered = computed(() => {
  const query = nameFilter.value.trim().toLowerCase();

  return products.value.filter(
    (p) =>
      (!query || p.name.toLowerCase().includes(query)) &&
      (!categoryFilter.value || p.category === categoryFilter.value)
  );
});

function buy(product: Product) {
  cart.add(product);
  lastAdded.value = product.name;
  clearTimeout(addedTimer);
  addedTimer = window.setTimeout(() => (lastAdded.value = ""), 2500);
}

onMounted(async () => {
  try {
    const [loadedProducts, loadedCategories] = await Promise.all([getProducts(), getCategories()]);
    products.value = loadedProducts;
    categories.value = loadedCategories;
  } catch (e) {
    error.value = e instanceof ApiError ? e.detail : "Wystąpił nieoczekiwany błąd.";
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <h1 class="h3 mb-3">Produkty</h1>

  <div v-if="error" class="alert alert-danger">{{ error }}</div>
  <div v-if="lastAdded" class="alert alert-success py-2">Dodano do koszyka: {{ lastAdded }}</div>

  <div class="row g-2 mb-3">
    <div class="col-12 col-md-6">
      <input v-model="nameFilter" class="form-control" placeholder="Szukaj po nazwie..." aria-label="Filtr nazwy" />
    </div>
    <div class="col-12 col-md-6">
      <select v-model="categoryFilter" class="form-select" aria-label="Filtr kategorii">
        <option value="">Wszystkie kategorie</option>
        <option v-for="c in categories" :key="c._id" :value="c._id">{{ c.name }}</option>
      </select>
    </div>
  </div>

  <div v-if="loading" class="text-muted">Ładowanie...</div>

  <div v-else class="table-responsive">
    <table class="table table-striped table-hover align-middle">
      <thead>
        <tr>
          <th>Nazwa</th>
          <th>Opis</th>
          <th>Kategoria</th>
          <th class="text-end">Cena</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in filtered" :key="p._id">
          <td>{{ p.name }}</td>
          <td>{{ htmlToText(p.description) }}</td>
          <td>{{ categoryName(p.category) }}</td>
          <td class="text-end">{{ formatPrice(p.price) }}</td>
          <td class="text-end">
            <button v-if="auth.isClient" class="btn btn-primary btn-sm" @click="buy(p)">Kup</button>
          </td>
        </tr>
        <tr v-if="filtered.length === 0">
          <td colspan="5" class="text-center text-muted">Brak produktów spełniających kryteria.</td>
        </tr>
      </tbody>
    </table>
  </div>

  <p v-if="!auth.isLoggedIn" class="text-muted small">Zaloguj się jako klient, aby dodawać produkty do koszyka.</p>
</template>