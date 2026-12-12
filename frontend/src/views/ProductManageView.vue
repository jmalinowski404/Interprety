<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { ApiError } from "../api/client";
import { getCategories } from "../api/categories";
import { getProducts } from "../api/products";
import type { Category, Product } from "../types/product";
import { formatPrice } from "../utils/format";

const route = useRoute();

const products = ref<Product[]>([]);
const categories = ref<Category[]>([]);
const loading = ref(true);
const error = ref("");

const saved = route.query.saved;

const categoryName = (id: string) => categories.value.find((c) => c._id === id)?.name ?? "—";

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
  <div class="d-flex justify-content-between align-items-center mb-3">
    <h1 class="h3 mb-0">Zarządzanie produktami</h1>
    <RouterLink to="/manage/products/new" class="btn btn-primary">Dodaj produkt</RouterLink>
  </div>

  <div v-if="saved === 'created'" class="alert alert-success">Produkt został dodany.</div>
  <div v-if="saved === 'updated'" class="alert alert-success">Produkt został zaktualizowany.</div>
  <div v-if="error" class="alert alert-danger">{{ error }}</div>

  <div v-if="loading" class="text-muted">Ładowanie...</div>

  <div v-else class="table-responsive">
    <table class="table table-striped table-hover align-middle">
      <thead>
        <tr>
          <th>Nazwa</th>
          <th>Kategoria</th>
          <th class="text-end">Cena</th>
          <th class="text-end">Waga</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in products" :key="p._id">
          <td>{{ p.name }}</td>
          <td>{{ categoryName(p.category) }}</td>
          <td class="text-end">{{ formatPrice(p.price) }}</td>
          <td class="text-end">{{ p.weight }}</td>
          <td class="text-end">
            <RouterLink :to="`/manage/products/${p._id}/edit`" class="btn btn-outline-primary btn-sm">Edytuj</RouterLink>
          </td>
        </tr>
        <tr v-if="products.length === 0">
          <td colspan="5" class="text-center text-muted">Brak produktów.</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>