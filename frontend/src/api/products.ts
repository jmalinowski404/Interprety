import { apiRequest } from "./client";
import type { Product } from "@/types/product";

export const getProducts = () => apiRequest<Product[]>('/products');