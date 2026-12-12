<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { ApiError } from "../api/client";
import { getOrder, updateOrderStatus } from "../api/orders";
import { getOrderStatuses } from "../api/orderStatuses";
import { getProducts } from "../api/products";
import { useAuthStore } from "../stores/auth";
import type { Order, OrderStatus } from "../types/order";
import type { Product } from "../types/product";
import { formatDate, formatPrice } from "../utils/format";
import { actionLabel, nextStatuses, orderTotal, statusBadge } from "../utils/order";

const route = useRoute();
const auth = useAuthStore();
const id = route.params.id as string;

const order = ref<Order | null>(null);
const statuses = ref<OrderStatus[]>([]);
const products = ref<Product[]>([]);
const loading = ref(true);
const changing = ref(false);
const error = ref("");
const success = ref("");

const statusName = computed(() => statuses.value.find((s) => s._id === order.value?.status)?.name ?? "—");
const productName = (productId: string) => products.value.find((p) => p._id === productId)?.name ?? productId;
const actions = computed(() => (auth.isWorker ? nextStatuses[statusName.value] ?? [] : []));

async function changeStatus(target: string) {
  error.value = "";
  success.value = "";
  changing.value = true;

  try {
    const response = await updateOrderStatus(id, target);
    order.value = response.order;
    success.value = response.message;
  } catch (e) {
    error.value = e instanceof ApiError ? e.detail : "Wystąpił nieoczekiwany błąd.";
  } finally {
    changing.value = false;
  }
}

onMounted(async () => {
  try {
    const [loadedOrder, loadedStatuses, loadedProducts] = await Promise.all([
      getOrder(id),
      getOrderStatuses(),
      getProducts(),
    ]);
    order.value = loadedOrder;
    statuses.value = loadedStatuses;
    products.value = loadedProducts;
  } catch (e) {
    error.value = e instanceof ApiError ? e.detail : "Wystąpił nieoczekiwany błąd.";
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <RouterLink to="/orders" class="btn btn-link px-0 mb-2">← Wróć do listy</RouterLink>

  <div v-if="error" class="alert alert-danger">{{ error }}</div>
  <div v-if="success" class="alert alert-success">{{ success }}</div>
  <div v-if="loading" class="text-muted">Ładowanie...</div>

  <template v-else-if="order">
    <h1 class="h4 mb-3">Zamówienie <code>{{ order._id }}</code></h1>

    <dl class="row">
      <dt class="col-sm-3">Stan</dt>
      <dd class="col-sm-9"><span class="badge" :class="statusBadge(statusName)">{{ statusName }}</span></dd>
      <dt class="col-sm-3">Data utworzenia</dt>
      <dd class="col-sm-9">{{ formatDate(order.createdAt) }}</dd>
      <dt class="col-sm-3">Data zatwierdzenia</dt>
      <dd class="col-sm-9">{{ formatDate(order.approvedAt) }}</dd>
      <dt class="col-sm-3">Użytkownik</dt>
      <dd class="col-sm-9">{{ order.username }}</dd>
      <dt class="col-sm-3">Email</dt>
      <dd class="col-sm-9">{{ order.email }}</dd>
      <dt class="col-sm-3">Telefon</dt>
      <dd class="col-sm-9">{{ order.phoneNumber }}</dd>
    </dl>

    <div class="table-responsive mb-3">
      <table class="table align-middle">
        <thead>
          <tr>
            <th>Produkt</th>
            <th class="text-end">Ilość</th>
            <th class="text-end">Cena jedn.</th>
            <th class="text-end">Razem</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in order.items" :key="item.product">
            <td>{{ productName(item.product) }}</td>
            <td class="text-end">{{ item.quantity }}</td>
            <td class="text-end">{{ formatPrice(item.unitPrice) }}</td>
            <td class="text-end">{{ formatPrice(item.unitPrice * item.quantity) }}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th colspan="3" class="text-end">Łączna wartość</th>
            <th class="text-end">{{ formatPrice(orderTotal(order)) }}</th>
          </tr>
        </tfoot>
      </table>
    </div>

    <div v-if="actions.length" class="d-flex flex-wrap gap-2">
      <button
        v-for="target in actions"
        :key="target"
        class="btn"
        :class="actionLabel[target]?.button"
        :disabled="changing"
        @click="changeStatus(target)"
      >
        {{ actionLabel[target]?.text ?? target }}
      </button>
    </div>
  </template>
</template>