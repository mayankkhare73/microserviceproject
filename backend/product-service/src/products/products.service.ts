import { Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  Product,
  CreateProductDto,
  UpdateProductDto,
} from './entities/product.entity';

@Injectable()
export class ProductsService {
  private products: Map<string, Product> = new Map();

  create(createProductDto: CreateProductDto): Product {
    const id = uuidv4();
    const now = new Date().toISOString();
    const product: Product = {
      id,
      ...createProductDto,
      createdAt: now,
      updatedAt: now,
    };
    this.products.set(id, product);
    return product;
  }

  findAll(): Product[] {
    return Array.from(this.products.values());
  }

  findOne(id: string): Product {
    const product = this.products.get(id);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  update(id: string, updateProductDto: UpdateProductDto): Product {
    const product = this.findOne(id);
    const updated: Product = {
      ...product,
      ...updateProductDto,
      updatedAt: new Date().toISOString(),
    };
    this.products.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    if (!this.products.has(id)) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    this.products.delete(id);
  }

  findByIds(ids: string[]): Product[] {
    return ids
      .map((id) => this.products.get(id))
      .filter((p): p is Product => p !== undefined);
  }
}
