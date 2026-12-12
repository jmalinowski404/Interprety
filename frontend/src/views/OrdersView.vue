<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { ApiError } from "../api/client";
import { getOrders } from "../api/orders";
import { getOrderStatuses } from "../api/orderStatuses";
import { useAuthStore } from "../stores/auth";
import type { Order, OrderStatus } from "../types/order";
import { formatDate, formatPrice } from "../utils/format";
import { orderTotal, statusBadge } from "../utils/order";

const auth = useAuthStore();

const orders = ref<Order[]>([]);
const statuses = ref<OrderStatus[]>([]);
const loading = ref(true);
const error = ref("");

const statusFilter = ref("");
const usernameFilter = ref("");

const statusName = (id: string) => statuses.value.find((s) => s._id === id)?.name ?? "—";

const sorted = computed(() =>
  [...orders.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
);

async function load() {
  loading.value = true;
  error.value = "";

  try {
    orders.value = await getOrders({
      status: statusFilter.value || undefined,
      username: auth.isWorker ? usernameFilter.value.trim() || undefined : undefined,
    });
  } catch (e) {
    error.value = e instanceof ApiError ? e.detail : "Wystąpił nieoczekiwany błąd.";
  } finally {
    loading.value = false;
  }
}

watch(statusFilter, load);

onMounted(async () => {
  try {
    statuses.value = await getOrderStatuses();
  } catch (e) {
    error.value = e instanceof ApiError ? e.detail : "Wystąpił nieoczekiwany błąd.";
  }

  await load();
});
</script>

<template>
  <h1 class="h3 mb-3">{{ auth.isWorker ? "Wszystkie zamówienia" : "Moje zamówienia" }}</h1>

  <div v-if="error" class="alert alert-danger">{{ error }}</div>

  <form class="row g-2 mb-3" @submit.prevent="load">
    <div class="col-12 col-md-4">
      <select v-model="statusFilter" class="form-select" aria-label="Filtr stanu">
        <option value="">Wszystkie stany</option>
        <option v-for="s in statuses" :key="s._id" :value="s.name">{{ s.name }}</option>
      </select>
    </div>
    <template v-if="auth.isWorker">
      <div class="col-12 col-md-5">
        <input v-model="usernameFilter" class="form-control" placeholder="Nazwa użytkownika..." aria-label="Filtr użytkownika" />
      </div>
      <div class="col-12 col-md-3">
        <button type="submit" class="btn btn-outline-primary w-100">Szukaj</button>
      </div>
    </template>
  </form>

  <div v-if="loading" class="text-muted">Ładowanie...</div>

  <div v-else class="table-responsive">
    <table class="table table-striped table-hover align-middle">
      <thead>
        <tr>
          <th>Identyfikator</th>
          <th v-if="auth.isWorker">Użytkownik</th>
          <th>Utworzono</th>
          <th>Zatwierdzono</th>
          <th>Stan</th>
          <th class="text-end">Wartość</th>
        </tr>
      </thead>
      <tbody>
        <RouterLink v-for="o in sorted" :key="o._id" :to="`/orders/${o._id}`"custom v-slot="{ navigate }">
            <tr @click="navigate" class="clickable-row">
                <td><code>{{ o._id }}</code></td>
                <td v-if="auth.isWorker">{{ o.username }}</td>
                <td>{{ formatDate(o.createdAt) }}</td>
                <td>{{ formatDate(o.approvedAt) }}</td>
                <td>
                <span class="badge" :class="statusBadge(statusName(o.status))">
                    {{ statusName(o.status) }}
                </span>
                </td>
                <td class="text-end">{{ formatPrice(orderTotal(o)) }}</td>
            </tr>
        </RouterLink>
        <tr v-if="sorted.length === 0">
          <td :colspan="auth.isWorker ? 6 : 5" class="text-center text-muted">Brak zamówień spełniających kryteria.</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>