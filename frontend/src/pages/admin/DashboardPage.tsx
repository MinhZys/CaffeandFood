import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { getMenuCategories, getMenuProducts } from '@/api/menu';
import { Category } from '@/types';
import { MenuProduct } from '@/api/menu';
import { UtensilsCrossed, FolderTree, CircleCheck } from 'lucide-react';

export default function DashboardPage() {
  const [products, setProducts] = useState<MenuProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getMenuProducts(), getMenuCategories()])
      .then(([loadedProducts, loadedCategories]) => {
        if (cancelled) return;
        setProducts(loadedProducts);
        setCategories(loadedCategories);
      })
      .catch(() => {
        if (!cancelled) setLoadError('Không thể tải dữ liệu thực đơn từ máy chủ.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tổng quan hoạt động quán"
        description="Các số liệu bên dưới được tải trực tiếp từ cơ sở dữ liệu."
        actions={
          <Link to="/admin/menu">
            <Button size="sm" variant="outline">Quản lý thực đơn</Button>
          </Link>
        }
      />

      {isLoading ? (
        <p className="py-8 text-center text-sm text-espresso/60">Đang tải dữ liệu...</p>
      ) : loadError ? (
        <p role="alert" className="py-8 text-center text-sm text-red-600">{loadError}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Tổng số món"
            value={products.length}
            icon={<UtensilsCrossed className="w-5 h-5 text-terracotta" />}
          />
          <StatCard
            title="Món đang kinh doanh"
            value={products.filter((product) => product.available).length}
            icon={<CircleCheck className="w-5 h-5 text-sage" />}
          />
          <StatCard
            title="Danh mục thực đơn"
            value={categories.length}
            icon={<FolderTree className="w-5 h-5 text-espresso" />}
          />
        </div>
      )}

      <EmptyState
        title="Chưa có dữ liệu đơn hàng và doanh thu"
        description="Order và report service chưa có API để đọc các số liệu này. Không hiển thị số liệu mẫu."
      />
    </div>
  );
}
