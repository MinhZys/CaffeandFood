// File: CategoriesPage.tsx
// Chức năng: Quản lý danh mục món ăn bằng dữ liệu thật từ menu-service.
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import apiClient from '@/api/client';
import { SearchInput } from '@/components/ui/SearchInput';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Category } from '@/types';
import { toast } from '@/stores/useToastStore';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  // Tải danh mục và áp dụng tìm kiếm, phân trang từ Database.
  useEffect(() => {
    let cancelled = false;
    const loadCategories = async () => {
      setLoading(true);
      try {
        const { data } = await apiClient.get<{
          content: Category[];
          totalPages: number;
        }>(`/menu/categories?keyword=${encodeURIComponent(search)}&page=${page}&size=10&sort=displayOrder`);
        if (!cancelled) {
          setCategories(data.content);
          setTotalPages(data.totalPages);
        }
      } catch (error: any) {
        toast.error(error?.response?.data?.message || 'Không thể tải danh mục');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    const timer = window.setTimeout(loadCategories, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [search, page]);

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name,
        description,
        displayOrder: editingCategory?.displayOrder ?? categories.length + 1,
        active: editingCategory?.active ?? true,
      };
      if (editingCategory) {
        await apiClient.put(`/menu/categories/${editingCategory.id}`, payload);
        toast.success('Đã cập nhật danh mục thành công!');
      } else {
        await apiClient.post('/menu/categories', payload);
        toast.success('Đã tạo danh mục mới!');
      }
      setIsModalOpen(false);
      setPage(0);
      setSearch('');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Không thể lưu danh mục');
    }
  };

  const confirmDelete = async () => {
    if (!deletingCategory) return;
    try {
      await apiClient.delete(`/menu/categories/${deletingCategory.id}`);
      toast.success('Đã xóa danh mục!');
      setDeletingCategory(null);
      setPage(0);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Không thể xóa danh mục');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Danh mục Món ăn"
        description="Phân loại các dòng thức uống và đồ ăn để hiển thị gọn gàng trên menu"
        actions={
          <Button onClick={handleOpenAdd} leftIcon={<Plus className="w-4 h-4" />}>
            Thêm danh mục
          </Button>
        }
      />

      <div className="w-full max-w-sm">
        <SearchInput
          placeholder="Tìm kiếm danh mục..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
          onClear={() => setSearch('')}
        />
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 text-sm text-espresso/50">Đang tải danh mục...</div>
          ) : categories.length === 0 ? (
            <EmptyState title="Không có danh mục" description="Thêm danh mục đầu tiên để bắt đầu quản lý thực đơn." />
          ) : (
          <table className="w-full text-left text-xs md:text-sm text-espresso">
            <thead className="bg-[#FAF6F0] text-espresso/70 font-bold border-b border-[#EDE5DA] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-4 pl-6">Thứ tự</th>
                <th className="p-4">Tên danh mục</th>
                <th className="p-4">Số lượng món</th>
                <th className="p-4 pr-6 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE3]">
              {categories.map((cat, idx) => (
                <tr key={cat.id} className="hover:bg-[#FAF6F0] transition-colors">
                  <td className="p-4 pl-6 font-bold text-espresso/50">#{idx + 1}</td>
                  <td className="p-4">
                    <div className="font-bold text-espresso">{cat.name}</div>
                    <div className="text-xs text-espresso/50 font-mono">/{cat.slug}</div>
                  </td>
                  <td className="p-4 font-semibold text-espresso">{cat.itemCount || 0} món</td>
                  <td className="p-4 pr-6 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingCategory(cat);
                          setName(cat.name);
                          setDescription(cat.description || '');
                          setIsModalOpen(true);
                        }}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setDeletingCategory(cat)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </CardContent>
        <Pagination
          currentPage={page + 1}
          totalPages={totalPages}
          onPageChange={(nextPage) => setPage(nextPage - 1)}
          className="px-4"
        />
      </Card>

      <ConfirmDialog
        isOpen={Boolean(deletingCategory)}
        title="Xóa danh mục"
        message={`Bạn có chắc muốn xóa danh mục "${deletingCategory?.name}"?`}
        onClose={() => setDeletingCategory(null)}
        onConfirm={confirmDelete}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Sửa danh mục' : 'Thêm danh mục mới'}
        maxWidth="sm"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Tên danh mục"
            placeholder="Ví dụ: Cà phê Phin"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Mô tả tóm tắt"
            placeholder="Mô tả nhóm món..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit">Lưu danh mục</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
