import { apiRequest } from "./client";
import type { CreateOrderPayload, Order } from "../types/order";

export const createOrder = (payload: CreateOrderPayload) =>
  apiRequest<{ message: string; order: Order }>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });