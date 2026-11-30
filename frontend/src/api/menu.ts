import apiClient from '@/api/client';
import { API_ENDPOINTS } from '@/api/endpoints';
import { Category, MenuItem } from '@/types';

interface ApiPage<T> {
  content: T[];
  totalPages: number;
}

export interface MenuProduct extends MenuItem {
  code: string;
  costPrice: number;
  displayOrder: number;
}

interface MenuProductDto {
  id: number;
  categoryId: number;
  code: string;
  name: string;
  description: string | null;
  price: number;
  costPrice: number;
  available: boolean;
  popular: boolean;
  isNew: boolean;
  preparationTimeMinutes: number;
  displayOrder: number;
  imageUrl: string | null;
}

async function getAllPages<T>(url: string): Promise<T[]> {
  const pageSize = 100;
  const firstPage = await apiClient.get<ApiPage<T>>(`${url}?page=0&size=${pageSize}`);
  const results = [...firstPage.data.content];

  for (let page = 1; page < firstPage.data.totalPages; page += 1) {
    const response = await apiClient.get<ApiPage<T>>(`${url}?page=${page}&size=${pageSize}`);
    results.push(...response.data.content);
  }

  return results;
}

export async function getMenuCategories(): Promise<Category[]> {
  return getAllPages<Category>(API_ENDPOINTS.MENU.CATEGORIES);
}

export async function getMenuProducts(): Promise<MenuProduct[]> {
  const products = await getAllPages<MenuProductDto>(API_ENDPOINTS.MENU.ITEMS);
  return products.map((product) => ({
    id: product.id,
    categoryId: product.categoryId,
    code: product.code,
    name: product.name,
    description: product.description ?? '',
    price: product.price,
    costPrice: product.costPrice,
    imageUrl: product.imageUrl ?? '',
    available: product.available,
    isPopular: product.popular,
    isNew: product.isNew,
    preparationTimeMinutes: product.preparationTimeMinutes,
    displayOrder: product.displayOrder,
  }));
}
