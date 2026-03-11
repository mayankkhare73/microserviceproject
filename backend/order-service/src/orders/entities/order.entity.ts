export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED';

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderItems: OrderItem[];
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderDto {
  orderItems: { productId: string; quantity: number }[];
  customerName: string;
  customerEmail: string;
}

export interface UpdateOrderDto {
  status?: OrderStatus;
  orderItems?: { productId: string; quantity: number }[];
}
