export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  stockQuantity: number;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductDto {
  name: string;
  description: string;
  price: number;
  sku: string;
  stockQuantity: number;
  category: string;
}

export interface UpdateProductDto extends Partial<CreateProductDto> {}
