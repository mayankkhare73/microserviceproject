export const PRODUCT_API = 'http://localhost:3001';
export const ORDER_API = 'http://localhost:3002';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  stockQuantity: number;
  category: string;
}

export interface Order {
  id: string;
  orderItems: { productId: string; quantity: number; unitPrice: number }[];
  customerName: string;
  customerEmail: string;
  status: string;
  totalAmount: number;
  products?: Product[];
}

export async function fetchProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${PRODUCT_API}/products`);
    return res.json();
  } catch {
    return [];
  }
}

export async function fetchOrdersWithProducts(): Promise<Order[]> {
  try {
    const res = await fetch(`${ORDER_API}/orders/with-products`);
    return res.json();
  } catch {
    return [];
  }
}
