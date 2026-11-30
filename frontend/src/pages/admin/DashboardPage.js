import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { getMenuCategories, getMenuProducts } from '@/api/menu';
import { UtensilsCrossed, FolderTree, CircleCheck } from 'lucide-react';
export default function DashboardPage() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    useEffect(() => {
        let cancelled = false;
        Promise.all([getMenuProducts(), getMenuCategories()])
            .then(([loadedProducts, loadedCategories]) => {
            if (cancelled)
                return;
            setProducts(loadedProducts);
            setCategories(loadedCategories);
        })
            .catch(() => {
            if (!cancelled)
                setLoadError('Không thể tải dữ liệu thực đơn từ máy chủ.');
        })
            .finally(() => {
            if (!cancelled)
                setIsLoading(false);
        });
        return () => {
            cancelled = true;
        };
    }, []);
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "T\u1ED5ng quan ho\u1EA1t \u0111\u1ED9ng qu\u00E1n", description: "C\u00E1c s\u1ED1 li\u1EC7u b\u00EAn d\u01B0\u1EDBi \u0111\u01B0\u1EE3c t\u1EA3i tr\u1EF1c ti\u1EBFp t\u1EEB c\u01A1 s\u1EDF d\u1EEF li\u1EC7u.", actions: _jsx(Link, { to: "/admin/menu", children: _jsx(Button, { size: "sm", variant: "outline", children: "Qu\u1EA3n l\u00FD th\u1EF1c \u0111\u01A1n" }) }) }), isLoading ? (_jsx("p", { className: "py-8 text-center text-sm text-espresso/60", children: "\u0110ang t\u1EA3i d\u1EEF li\u1EC7u..." })) : loadError ? (_jsx("p", { role: "alert", className: "py-8 text-center text-sm text-red-600", children: loadError })) : (_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4", children: [_jsx(StatCard, { title: "T\u1ED5ng s\u1ED1 m\u00F3n", value: products.length, icon: _jsx(UtensilsCrossed, { className: "w-5 h-5 text-terracotta" }) }), _jsx(StatCard, { title: "M\u00F3n \u0111ang kinh doanh", value: products.filter((product) => product.available).length, icon: _jsx(CircleCheck, { className: "w-5 h-5 text-sage" }) }), _jsx(StatCard, { title: "Danh m\u1EE5c th\u1EF1c \u0111\u01A1n", value: categories.length, icon: _jsx(FolderTree, { className: "w-5 h-5 text-espresso" }) })] })), _jsx(EmptyState, { title: "Ch\u01B0a c\u00F3 d\u1EEF li\u1EC7u \u0111\u01A1n h\u00E0ng v\u00E0 doanh thu", description: "Order v\u00E0 report service ch\u01B0a c\u00F3 API \u0111\u1EC3 \u0111\u1ECDc c\u00E1c s\u1ED1 li\u1EC7u n\u00E0y. Kh\u00F4ng hi\u1EC3n th\u1ECB s\u1ED1 li\u1EC7u m\u1EABu." })] }));
}
