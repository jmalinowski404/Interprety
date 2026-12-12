<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ApiError } from "../api/client";
import { getCategories } from "../api/categories";
import { createProduct, getProduct, updateProduct } from "../api/products";
import type { Category, Product, ProductPayload } from "../types/product";

const route = useRoute();
const router = useRouter();

const id = route.params.id as string | undefined;
const isEdit = id !== undefined;

const name = ref("");
const description = ref("");
const price = ref("");
const weight = ref("");
const category = ref("");

const categories = ref<Category[]>([]);
const original = ref<Product | null>(null);

const loading = ref(true);
const saving = ref(false);
const loadError = ref("");
const serverError = ref("");
const info = ref("");
const fieldErrors = ref<Record<string, string>>({});
const serverFieldErrors = ref<Record<string, string>>({});
const otherServerErrors = ref<string[]>([]);

const FIELDS = ["name", "description", "price", "weight", "category"];

const err = (field: string) => fieldErrors.value[field] || serverFieldErrors.value[field] || "";

const toNumber = (value: string) => {
  const text = value.trim().replace(",", ".");
  return text === "" ? NaN : Number(text);
};

function validate() {
  const errors: Record<string, string> = {};

  if (!name.value.trim()) errors.name = "Nazwa nie może być pusta.";
  if (!description.value.trim()) errors.description = "Opis nie może być pusty.";
  if (!(toNumber(price.value) > 0)) errors.price = "Cena musi być liczbą większą od zera.";
  if (!(toNumber(weight.value) > 0)) errors.weight = "Waga musi być liczbą większą od zera.";
  if (!category.value) errors.category = "Wybierz kategorię.";

  fieldErrors.value = errors;
  return Object.keys(errors).length === 0;
}

function currentValues(): ProductPayload {
  return {
    name: name.value.trim(),
    description: description.value.trim(),
    price: toNumber(price.value),
    weight: toNumber(weight.value),
    category: category.value,
  };
}

function changedFields(values: ProductPayload): Partial<ProductPayload> {
  const changes: Record<string, unknown> = {};

  for (const key of Object.keys(values) as (keyof ProductPayload)[]) {
    if (values[key] !== original.value?.[key]) changes[key] = values[key];
  }

  return changes as Partial<ProductPayload>;
}

function showServerError(e: unknown) {
  if (!(e instanceof ApiError)) {
    serverError.value = "Wystąpił nieoczekiwany błąd.";
    return;
  }

  serverError.value = e.detail;

  for (const fe of e.errors) {
    if (FIELDS.includes(fe.field)) {
      serverFieldErrors.value[fe.field] ??= fe.message;
    } else {
      otherServerErrors.value.push(`${fe.field}: ${fe.message}`);
    }
  }
}

async function submit() {
  serverError.value = "";
  serverFieldErrors.value = {};
  otherServerErrors.value = [];
  info.value = "";

  if (!validate()) return;

  const values = currentValues();
  saving.value = true;

  try {
    if (isEdit) {
      const changes = changedFields(values);

      if (Object.keys(changes).length === 0) {
        info.value = "Nie wprowadzono żadnych zmian.";
        return;
      }

      await updateProduct(id!, changes);
      await router.push({ name: "manage-products", query: { saved: "updated" } });
    } else {
      await createProduct(values);
      await router.push({ name: "manage-products", query: { saved: "created" } });
    }
  } catch (e) {
    showServerError(e);
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  try {
    categories.value = await getCategories();

    if (isEdit) {
      const product = await getProduct(id!);
      original.value = product;
      name.value = product.name;
      description.value = product.description;
      price.value = String(product.price);
      weight.value = String(product.weight);
      category.value = product.category;
    }
  } catch (e) {
    loadError.value = e instanceof ApiError ? e.detail : "Wystąpił nieoczekiwany błąd.";
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <RouterLink to="/manage/products" class="btn btn-link px-0 mb-2">← Wróć do listy</RouterLink>
  <h1 class="h3 mb-3">{{ isEdit ? "Edycja produktu" : "Nowy produkt" }}</h1>

  <div v-if="loadError" class="alert alert-danger">{{ loadError }}</div>
  <div v-if="loading" class="text-muted">Ładowanie...</div>

  <template v-else-if="!loadError">
    <div v-if="serverError" class="alert alert-danger">
      <div>{{ serverError }}</div>
      <ul v-if="otherServerErrors.length" class="mb-0 mt-2">
        <li v-for="(message, i) in otherServerErrors" :key="i">{{ message }}</li>
      </ul>
    </div>
    <div v-if="info" class="alert alert-info">{{ info }}</div>

    <form class="row g-3" novalidate @submit.prevent="submit">
      <div class="col-12">
        <label for="name" class="form-label">Nazwa</label>
        <input id="name" v-model="name" class="form-control" :class="{ 'is-invalid': err('name') }" />
        <div class="invalid-feedback">{{ err("name") }}</div>
      </div>

      <div class="col-12">
        <label for="description" class="form-label">Opis</label>
        <textarea
          id="description"
          v-model="description"
          rows="4"
          class="form-control"
          :class="{ 'is-invalid': err('description') }"
        ></textarea>
        <div class="invalid-feedback">{{ err("description") }}</div>
        <div class="form-text">Opis może zawierać HTML.</div>
      </div>

      <div class="col-12 col-md-4">
        <label for="price" class="form-label">Cena (zł)</label>
        <input id="price" v-model="price" inputmode="decimal" class="form-control" :class="{ 'is-invalid': err('price') }" />
        <div class="invalid-feedback">{{ err("price") }}</div>
      </div>

      <div class="col-12 col-md-4">
        <label for="weight" class="form-label">Waga</label>
        <input id="weight" v-model="weight" inputmode="decimal" class="form-control" :class="{ 'is-invalid': err('weight') }" />
        <div class="invalid-feedback">{{ err("weight") }}</div>
      </div>

      <div class="col-12 col-md-4">
        <label for="category" class="form-label">Kategoria</label>
        <select id="category" v-model="category" class="form-select" :class="{ 'is-invalid': err('category') }">
          <option value="" disabled>Wybierz kategorię</option>
          <option v-for="c in categories" :key="c._id" :value="c._id">{{ c.name }}</option>
        </select>
        <div class="invalid-feedback">{{ err("category") }}</div>
      </div>

      <div class="col-12">
        <button type="submit" class="btn btn-primary" :disabled="saving">
          {{ saving ? "Zapisywanie..." : isEdit ? "Zapisz zmiany" : "Dodaj produkt" }}
        </button>
      </div>
    </form>
  </template>
</template>