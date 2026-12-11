<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { ApiError } from "../api/client";
import { createOrder } from "../api/orders";
import { getOrderStatuses } from "../api/orderStatuses";
import { useAuthStore } from "../stores/auth";
import { useCartStore } from "../stores/cart";
import type { FieldError } from "../api/client";
import type { Order, OrderStatus } from "../types/order";
import { formatDate, formatPrice } from "../utils/format";

const auth = useAuthStore();
const cart = useCartStore();

const username = ref(auth.user?.login ?? "");
const email = ref("");
const phoneNumber = ref("");

const statuses = ref<OrderStatus[]>([]);
const fieldErrors = ref<Record<string, string>>({});
const serverError = ref("");
const serverFieldErrors = ref<FieldError[]>([]);
const loading = ref(false);
const created = ref<Order | null>(null);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9 \-]{9,15}$/;

const round = (value: number) => Math.round(value * 100) / 100;

const createdStatus = computed(
  () => statuses.value.find((s) => s._id === created.value?.status)?.name ?? "—"
);

const createdTotal = computed(() =>
  round((created.value?.items ?? []).reduce((sum, i) => sum + i.unitPrice * i.quantity, 0))
);

function onQuantityChange(productId: string, event: Event) {
  const input = event.target as HTMLInputElement;
  const value = input.valueAsNumber;

  const quantity = Number.isNaN(value) ? 0 : Math.max(0, Math.floor(value));

  input.value = String(quantity);
  cart.setQuantity(productId, quantity);
}

function validate() {
  const errors: Record<string, string> = {};

  if (cart.items.length === 0) {
    errors.cart = "Koszyk jest pusty.";
  }

  for (const item of cart.items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      errors[`qty:${item.productId}`] = "Ilość musi być liczbą całkowitą większą od zera.";
    }
  }

  if (!username.value.trim()) errors.username = "Nazwa użytkownika jest wymagana.";
  if (!EMAIL_REGEX.test(email.value.trim())) errors.email = "Podaj poprawny adres email.";
  if (!PHONE_REGEX.test(phoneNumber.value.trim())) {
    errors.phoneNumber = "Podaj poprawny numer telefonu (9-15 cyfr, opcjonalnie +, spacje i myślniki).";
  }

  fieldErrors.value = errors;
  return Object.keys(errors).length === 0;
}

async function submit() {
  serverError.value = "";
  serverFieldErrors.value = [];

  if (!validate()) return;

  loading.value = true;

  try {
    const response = await createOrder({
      username: username.value.trim(),
      email: email.value.trim(),
      phoneNumber: phoneNumber.value.trim(),
      items: cart.items.map((i) => ({ product: i.productId, quantity: i.quantity })),
    });

    created.value = response.order;
    cart.clear();
  } catch (e) {
    if (e instanceof ApiError) {
      serverError.value = e.detail;
      serverFieldErrors.value = e.errors;
    } else {
      serverError.value = "Wystąpił nieoczekiwany błąd.";
    }
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  try {
    statuses.value = await getOrderStatuses();
  } catch {
  }
});
</script>

<template>
  <h1 class="h3 mb-3">Zamówienie</h1>

  <div v-if="created" class="card">
    <div class="card-body">
      <h2 class="h5 text-success">Zamówienie zostało złożone</h2>
      <dl class="row mb-3">
        <dt class="col-sm-4">Identyfikator</dt>
        <dd class="col-sm-8"><code>{{ created._id }}</code></dd>
        <dt class="col-sm-4">Stan</dt>
        <dd class="col-sm-8"><span class="badge text-bg-secondary">{{ createdStatus }}</span></dd>
        <dt class="col-sm-4">Data utworzenia</dt>
        <dd class="col-sm-8">{{ formatDate(created.createdAt) }}</dd>
        <dt class="col-sm-4">Wartość</dt>
        <dd class="col-sm-8">{{ formatPrice(createdTotal) }}</dd>
      </dl>
      <p class="text-muted">Zamówienie oczekuje na zatwierdzenie przez pracownika.</p>
      <RouterLink class="btn btn-primary" to="/">Wróć do produktów</RouterLink>
    </div>
  </div>

  <div v-else-if="cart.items.length === 0" class="alert alert-info">
    Koszyk jest pusty. <RouterLink to="/">Przejdź do produktów</RouterLink>, aby coś dodać.
  </div>

  <template v-else>
    <div v-if="serverError" class="alert alert-danger">
      <div>{{ serverError }}</div>
      <ul v-if="serverFieldErrors.length" class="mb-0 mt-2">
        <li v-for="(err, i) in serverFieldErrors" :key="i">{{ err.field }}: {{ err.message }}</li>
      </ul>
    </div>

    <div class="table-responsive mb-3">
      <table class="table align-middle">
        <thead>
          <tr>
            <th>Produkt</th>
            <th style="width: 190px">Ilość</th>
            <th class="text-end">Cena jedn.</th>
            <th class="text-end">Razem</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in cart.items" :key="item.productId">
            <td>
              {{ item.name }}
              <div v-if="fieldErrors[`qty:${item.productId}`]" class="text-danger small">
                {{ fieldErrors[`qty:${item.productId}`] }}
              </div>
            </td>
            <td>
              <div class="input-group input-group-sm">
                <button
                  class="btn btn-outline-secondary"
                  type="button"
                  :disabled="item.quantity <= 0"
                  aria-label="Zmniejsz ilość"
                  @click="cart.setQuantity(item.productId, item.quantity - 1)"
                >−</button>
                <input
                  type="number"
                  class="form-control text-center"
                  step="1"
                  min="0"
                  :value="item.quantity"
                  aria-label="Ilość"
                  @change="onQuantityChange(item.productId, $event)"
                />
                <button
                  class="btn btn-outline-secondary"
                  type="button"
                  aria-label="Zwiększ ilość"
                  @click="cart.setQuantity(item.productId, item.quantity + 1)"
                >+</button>
              </div>
            </td>
            <td class="text-end">{{ formatPrice(item.price) }}</td>
            <td class="text-end">{{ formatPrice(item.price * item.quantity) }}</td>
            <td class="text-end">
              <button class="btn btn-outline-danger btn-sm" type="button" @click="cart.remove(item.productId)">
                Usuń
              </button>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th colspan="3" class="text-end">Łączna wartość</th>
            <th class="text-end">{{ formatPrice(cart.totalPrice) }}</th>
            <th></th>
          </tr>
        </tfoot>
      </table>
    </div>

    <form class="row g-3" novalidate @submit.prevent="submit">
      <div class="col-12 col-md-4">
        <label for="username" class="form-label">Nazwa użytkownika</label>
        <input id="username" v-model="username" class="form-control" :class="{ 'is-invalid': fieldErrors.username }" />
        <div class="invalid-feedback">{{ fieldErrors.username }}</div>
      </div>
      <div class="col-12 col-md-4">
        <label for="email" class="form-label">Email</label>
        <input id="email" v-model="email" type="email" class="form-control" :class="{ 'is-invalid': fieldErrors.email }" />
        <div class="invalid-feedback">{{ fieldErrors.email }}</div>
      </div>
      <div class="col-12 col-md-4">
        <label for="phone" class="form-label">Numer telefonu</label>
        <input id="phone" v-model="phoneNumber" class="form-control" :class="{ 'is-invalid': fieldErrors.phoneNumber }" />
        <div class="invalid-feedback">{{ fieldErrors.phoneNumber }}</div>
      </div>

      <div class="col-12">
        <button type="submit" class="btn btn-primary" :disabled="loading">
          {{ loading ? "Wysyłanie..." : "Złóż zamówienie" }}
        </button>
      </div>
    </form>
  </template>
</template>