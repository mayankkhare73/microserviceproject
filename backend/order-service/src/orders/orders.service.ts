import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  Order,
  OrderItem,
  CreateOrderDto,
  UpdateOrderDto,
} from './entities/order.entity';
import { ProductClientService } from './product-client.service';

@Injectable()
export class OrdersService {
  private orders: Map<string, Order> = new Map();

  constructor(private readonly productClient: ProductClientService) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const orderItems: OrderItem[] = [];

    for (const item of createOrderDto.orderItems) {
      const product = await this.productClient.getProduct(item.productId);
      if (product.stockQuantity < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for product ${product.name}. Available: ${product.stockQuantity}`,
        );
      }
      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: product.price,
      });
    }

    const totalAmount = orderItems.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );

    const id = uuidv4();
    const now = new Date().toISOString();
    const order: Order = {
      id,
      orderItems,
      customerName: createOrderDto.customerName,
      customerEmail: createOrderDto.customerEmail,
      status: 'PENDING',
      totalAmount,
      createdAt: now,
      updatedAt: now,
    };
    this.orders.set(id, order);
    return order;
  }

  findAll(): Order[] {
    return Array.from(this.orders.values());
  }

  findOne(id: string): Order {
    const order = this.orders.get(id);
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    return order;
  }

  async findOrdersWithProducts(): Promise<
    Array<Order & { products: Awaited<ReturnType<ProductClientService['getProductsByIds']>> }>
  > {
    const orders = this.findAll();
    const result = [];

    for (const order of orders) {
      const productIds = order.orderItems.map((i) => i.productId);
      const products = await this.productClient.getProductsByIds(productIds);
      result.push({
        ...order,
        products,
      });
    }

    return result;
  }

  async update(id: string, updateOrderDto: UpdateOrderDto): Promise<Order> {
    const order = this.findOne(id);
    let orderItems = order.orderItems;
    let totalAmount = order.totalAmount;

    if (updateOrderDto.orderItems?.length) {
      orderItems = [];
      for (const item of updateOrderDto.orderItems) {
        const product = await this.productClient.getProduct(item.productId);
        if (product.stockQuantity < item.quantity) {
          throw new BadRequestException(
            `Insufficient stock for product ${product.name}. Available: ${product.stockQuantity}`,
          );
        }
        orderItems.push({
          productId: product.id,
          quantity: item.quantity,
          unitPrice: product.price,
        });
      }
      totalAmount = orderItems.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0,
      );
    }

    const updated: Order = {
      ...order,
      ...(updateOrderDto.status && { status: updateOrderDto.status }),
      orderItems,
      totalAmount,
      updatedAt: new Date().toISOString(),
    };
    this.orders.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    if (!this.orders.has(id)) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    this.orders.delete(id);
  }
}
