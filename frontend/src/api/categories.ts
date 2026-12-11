import { apiRequest } from "./client";
import type { Category } from "@/types/product";

export const getCategories = () => apiRequest<Category[]>('/categories');