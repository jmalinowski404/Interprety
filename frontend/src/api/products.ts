import { apiRequest } from "./client";
import type { Product, ProductPayload } from "../types/product";

export const getProducts = () => apiRequest<Product[]>("/products");

export const getProduct = (id: string) => apiRequest<Product>(`/products/${id}`);

export const createProduct = (payload: ProductPayload) =>
  apiRequest<{ message: string; product: Product }>("/products", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateProduct = (id: string, changes: Partial<ProductPayload>) =>
  apiRequest<{ message: string; product: Product }>(`/products/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });