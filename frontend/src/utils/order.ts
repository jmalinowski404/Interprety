import type { Order } from "../types/order"

const round = (value: number) => Math.round(value * 100) / 100;

export const orderTotal = (order: Order) =>
  round(order.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0));


export const nextStatuses: Record<string, string[]> = {
  NIEZATWIERDZONE: ["ZATWIERDZONE", "ANULOWANE"],
  ZATWIERDZONE: ["ZREALIZOWANE", "ANULOWANE"],
  ZREALIZOWANE: [],
  ANULOWANE: [],
};

export const statusBadge = (name: string) =>
  ({
    NIEZATWIERDZONE: "text-bg-warning",
    ZATWIERDZONE: "text-bg-info",
    ZREALIZOWANE: "text-bg-success",
    ANULOWANE: "text-bg-danger",
  })[name] ?? "text-bg-secondary";

export const actionLabel: Record<string, { text: string; button: string }> = {
  ZATWIERDZONE: { text: "Zatwierdź", button: "btn-success" },
  ZREALIZOWANE: { text: "Zrealizuj", button: "btn-primary" },
  ANULOWANE: { text: "Anuluj zamówienie", button: "btn-outline-danger" },
};