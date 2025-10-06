import { Company } from './user.model';

export interface Order {
  id: number;
  orderNumber: string;
  orderDate: string;
  status: string;
  totalAmount: number;
  shippingCost: number;
  taxAmount: number;
  shippingAddress: string;
  supplier: Company;
  items: OrderItem[];
}

export interface OrderItem {
  productId: number;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface CreateOrderRequest {
  shippingAddress: string;
  billingAddress: string;
  notes: string;
  items: {
    productId: number;
    quantity: number;
  }[];
}
