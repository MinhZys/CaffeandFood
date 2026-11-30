import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { SearchInput } from '@/components/ui/SearchInput';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { EmptyState } from '@/components/ui/EmptyState';
import { MenuProduct, getMenuCategories, getMenuProducts } from '@/api/menu';
import apiClient from '@/api/client';
import { API_ENDPOINTS } from '@/api/endpoints';
import { Category } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { toast } from '@/stores/useToastStore';
import { Plus, Edit2 } from 'lucide-react';

interface ProductForm {
  code: string;
  name: string;
  categoryId: number;
  price: number;
  costPrice: number;
  description: string;
  imageUrl: string;
  available: boolean;
}

const emptyForm = (categoryId = 0): ProductForm => ({
  code: '',
  name: '',
  categoryId,
  price: 0,
  costPrice: 0,
  description: '',
  imageUrl: '',
  available: true,
});

export default function MenuManagementPage() {
  const [items, setItems] = useState<MenuProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuProduct | null>(null);
  const [formData, setFormData] = useState<ProductForm>(emptyForm());

  const loadMenu = async () => {
    try {
      const [products, loadedCategories] = await Promise.all([
        getMenuProducts(),
        getMenuCategories(),
      ]);
      setItems(products);
      setCategories(loadedCategories);
      setLoadError(null);
    } catch {
      setLoadError('Không thể tải thực đơn từ máy chủ.');
      toast.error('Không thể tải thực đơn từ máy chủ.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadMenu();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredItems = useMemo(() => items.filter((item) => {
    const matchCategory = selectedCategory === 0 || item.categoryId === selectedCategory;
    const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  }), [items, selectedCategory, searchQuery]);

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      description: formData.description || null,
      imageUrl: formData.imageUrl || null,
      popular: editingItem?.isPopular ?? false,
      isNew: editingItem?.isNew ?? false,
      preparationTimeMinutes: editingItem?.preparationTimeMinutes ?? 0,
      displayOrder: editingItem?.displayOrder ?? items.length + 1,
    };

    try {
      if (editingItem) {
        await apiClient.put(API_ENDPOINTS.MENU.ITEM_DETAIL(editingItem.id), payload);
        toast.success('Đã cập nhật món ăn.');
      } else {
        await apiClient.post(API_ENDPOINTS.MENU.ITEMS, payload);
        toast.success('Đã thêm món vào thực đơn.');
      }
      setIsModalOpen(false);
      await loadMenu();
    } catch {
      toast.error('Không thể lưu món ăn. Vui lòng kiểm tra dữ liệu và thử lại.');
    }
  };

  const toggleAvailability = async (item: MenuProduct) => {
    try {
      await apiClient.put(API_ENDPOINTS.MENU.ITEM_DETAIL(item.id), {
        categoryId: item.categoryId,
        code: item.code,
        name: item.name,
        description: item.description,
        price: item.price,
        costPrice: item.costPrice,
        available: !item.available,
        popular: item.isPopular ?? false,
        isNew: item.isNew ?? false,
        preparationTimeMinutes: item.preparationTimeMinutes ?? 0,
        displayOrder: item.displayOrder,
        imageUrl: item.imageUrl || null,
      });
      await loadMenu();
      toast.success(`Đã cập nhật trạng thái món "${item.name}".`);
    } catch {
      toast.error('Không thể cập nhật trạng thái món.');
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormData(emptyForm(categories[0]?.id));
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản lý Món ăn & Đồ uống"
        description="Dữ liệu thực đơn được tải trực tiếp từ cơ sở dữ liệu."
        actions={
          <Button
            onClick={openAddModal}
            leftIcon={<Plus className="w-4 h-4" />}
            disabled={categories.length === 0}
          >
            Thêm món mới
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="w-full sm:w-80">
          <SearchInput
            placeholder="Tìm tên món ăn, đồ uống..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          <button
            onClick={() => setSelectedCategory(0)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedCategory === 0
                ? 'bg-terracotta text-white shadow-xs'
                : 'bg-white text-espresso/70 hover:bg-cream border border-[#EDE5DA]'
            }`}
          >
            Tất cả
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === category.id
                  ? 'bg-terracotta text-white shadow-xs'
                  : 'bg-white text-espresso/70 hover:bg-cream border border-[#EDE5DA]'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <p className="p-6 text-sm text-espresso/60">Đang tải thực đơn...</p>
          ) : loadError ? (
            <p role="alert" className="p-6 text-sm text-red-600">{loadError}</p>
          ) : filteredItems.length === 0 ? (
            <EmptyState title="Chưa có món ăn" description="Không có dữ liệu món ăn phù hợp trong cơ sở dữ liệu." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs md:text-sm text-espresso">
                <thead className="bg-[#FAF6F0] text-espresso/70 font-bold border-b border-[#EDE5DA] uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-4 pl-6">Món</th>
                    <th className="p-4">Danh mục</th>
                    <th className="p-4">Giá bán</th>
                    <th className="p-4">Trạng thái bán</th>
                    <th className="p-4 pr-6 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE3]">
                  {filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAF6F0] transition-colors">
                      <td className="p-4 pl-6">
                        <div className="font-bold text-espresso">{item.name}</div>
                        <p className="text-xs text-espresso/50 line-clamp-1 max-w-xs mt-0.5">
                          {item.description}
                        </p>
                      </td>
                      <td className="p-4 font-medium text-espresso/70">
                        {categories.find((category) => category.id === item.categoryId)?.name ?? ''}
                      </td>
                      <td className="p-4 font-black text-espresso">{formatCurrency(item.price)}</td>
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => void toggleAvailability(item)}
                          className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                            item.available
                              ? 'bg-sage-light text-sage hover:bg-sage/20'
                              : 'bg-red-50 text-red-600 hover:bg-red-100'
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full ${item.available ? 'bg-sage' : 'bg-red-500'}`} />
                          {item.available ? 'Đang bán' : 'Tạm hết'}
                        </button>
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingItem(item);
                            setFormData({
                              code: item.code,
                              name: item.name,
                              categoryId: item.categoryId,
                              price: item.price,
                              costPrice: item.costPrice,
                              description: item.description,
                              imageUrl: item.imageUrl,
                              available: item.available,
                            });
                            setIsModalOpen(true);
                          }}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Chỉnh sửa món ăn' : 'Thêm món ăn mới'}
        maxWidth="md"
      >
        <form onSubmit={saveProduct} className="space-y-4">
          <Input
            label="Mã món"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            required
          />
          <Input
            label="Tên món ăn / đồ uống"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Danh mục"
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: Number(e.target.value) })}
              options={categories.map((category) => ({ value: category.id, label: category.name }))}
              required
            />
            <Input
              label="Giá bán (VND)"
              type="number"
              min="0"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
              required
            />
          </div>
          <Input
            label="Giá vốn (VND)"
            type="number"
            min="0"
            value={formData.costPrice}
            onChange={(e) => setFormData({ ...formData, costPrice: Number(e.target.value) })}
          />
          <Input
            label="URL hình ảnh"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
          />
          <div>
            <label className="block text-xs font-semibold text-espresso/80 uppercase tracking-wider mb-1.5">
              Mô tả
            </label>
            <textarea
              rows={3}
              className="w-full bg-white border border-[#DDD5CA] rounded-xl text-espresso text-sm p-3 focus:outline-none focus:border-terracotta"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-espresso">
            <input
              type="checkbox"
              checked={formData.available}
              onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
            />
            Đang kinh doanh
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit">{editingItem ? 'Lưu thay đổi' : 'Thêm vào thực đơn'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
