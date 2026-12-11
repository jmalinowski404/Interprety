import { apiRequest } from "./client";
import type { OrderStatus } from "../types/order";

export const getOrderStatuses = () => apiRequest<OrderStatus[]>("/order-statuses");