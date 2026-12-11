export interface OrderItems {
    product: string;
    quantity: number;
    unitPrice: number;
}

export interface Order {
    _id: string;
    createdAt: string;
    approvedAt: string;
    status: string;
    user: string;
    username: string;
    email: string;
    phoneNumber: string;
    items: OrderItems[];
}

export interface OrderStatus {
    _id: string;
    name: string;
}

export interface CreateOrderPayload {
    username: string;
    email: string;
    phoneNumber: string;
    items: { product: string; quantity: number;}[];
}