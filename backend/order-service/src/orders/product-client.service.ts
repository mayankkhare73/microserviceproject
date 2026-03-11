import { Injectable, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

const PRODUCT_SERVICE_URL =
  process.env.PRODUCT_SERVICE_URL || 'http://localhost:3001';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  stockQuantity: number;
  category: string;
}

@Injectable()
export class ProductClientService {
  constructor(private readonly httpService: HttpService) {}

  async getProduct(id: string): Promise<Product> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<Product>(`${PRODUCT_SERVICE_URL}/products/${id}`),
      );
      return response.data;
    } catch (error: unknown) {
      const status = (error as { response?: { status?: number } })?.response
        ?.status;
      if (status === 404) {
        throw new BadRequestException(`Product with ID ${id} not found`);
      }
      throw new BadRequestException(
        'Failed to fetch product from Product Service',
      );
    }
  }

  async getProductsByIds(ids: string[]): Promise<Product[]> {
    if (ids.length === 0) return [];
    try {
      const response = await firstValueFrom(
        this.httpService.post<Product[]>(`${PRODUCT_SERVICE_URL}/products/batch`, {
          ids,
        }),
      );
      return response.data;
    } catch {
      throw new BadRequestException(
        'Failed to fetch products from Product Service',
      );
    }
  }
}
