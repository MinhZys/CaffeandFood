import apiClient from '@/api/client';
import { API_ENDPOINTS } from '@/api/endpoints';
async function getAllPages(url) {
    const pageSize = 100;
    const firstPage = await apiClient.get(`${url}?page=0&size=${pageSize}`);
    const results = [...firstPage.data.content];
    for (let page = 1; page < firstPage.data.totalPages; page += 1) {
        const response = await apiClient.get(`${url}?page=${page}&size=${pageSize}`);
        results.push(...response.data.content);
    }
    return results;
}
export async function getMenuCategories() {
    return getAllPages(API_ENDPOINTS.MENU.CATEGORIES);
}
export async function getMenuProducts() {
    const products = await getAllPages(API_ENDPOINTS.MENU.ITEMS);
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
