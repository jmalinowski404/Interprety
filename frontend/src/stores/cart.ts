import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import type { Product } from "../types/product"
import { useAuthStore } from "./auth";

export interface CartItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
}

const keyFor = (userId?: string) => (userId ? `cart:${userId}` : null);

const load = (userId?: string): CartItem[] => {
  const key = keyFor(userId);
  if (!key) return [];

  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
};

const round = (value: number) => Math.round(value * 100) / 100;

export const useCartStore = defineStore("cart", () => {
  const auth = useAuthStore();
  const items = ref<CartItem[]>([]);

  const totalCount = computed(() => items.value.reduce((sum, i) => sum + i.quantity, 0));
  const totalPrice = computed(() => round(items.value.reduce((sum, i) => sum + i.price * i.quantity, 0)));

  function add(product: Product) {
    const existing = items.value.find((i) => i.productId === product._id);

    if (existing) {
      existing.quantity += 1;
    } else {
      items.value.push({ productId: product._id, name: product.name, price: product.price, quantity: 1 });
    }
  }

  function setQuantity(productId: string, quantity: number) {
    const item = items.value.find((i) => i.productId === productId);
    if (item) item.quantity = quantity;
  }

  function remove(productId: string) {
    items.value = items.value.filter((i) => i.productId !== productId);
  }

  function clear() {
    items.value = [];
  }

  watch(() => auth.user?.id, (id) => (items.value = load(id)), { immediate: true });

  watch(
    items,
    (value) => {
      const key = keyFor(auth.user?.id);
      if (key) localStorage.setItem(key, JSON.stringify(value));
    },
    { deep: true }
  );

  return { items, totalCount, totalPrice, add, setQuantity, remove, clear };
});