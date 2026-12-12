import { apiRequest } from "./client";
import type { CreateOrderPayload, Order } from "../types/order";

export const createOrder = (payload: CreateOrderPayload) =>
  apiRequest<{ message: string; order: Order }>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const getOrders = (filters: { status?: string; username?: string } = {}) => {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.username) params.set("username", filters.username);

  const query = params.toString();
  return apiRequest<Order[]>(`/orders${query ? `?${query}` : ""}`);
};

export const getOrder = (id: string) => apiRequest<Order>(`/orders/${id}`);

export const updateOrderStatus = (id: string, status: string) =>
  apiRequest<{ message: string; order: Order }>(`/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });