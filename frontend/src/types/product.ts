export interface Category {
    _id: string;
    name: string;
}

export interface Product {
    _id: string;
    name: string;
    description: string;
    price: number;
    weight: number;
    category: string;
}

export interface ProductPayload {
  name: string;
  description: string;
  price: number;
  weight: number;
  category: string;
}