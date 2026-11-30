import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
import { toast } from '@/stores/useToastStore';
import { Plus, Edit2, Trash2 } from 'lucide-react';
export default function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [deletingCategory, setDeletingCategory] = useState(null);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    // Tải danh mục và áp dụng tìm kiếm, phân trang từ Database.
    useEffect(() => {
        let cancelled = false;
        const loadCategories = async () => {
            setLoading(true);
            try {
                const { data } = await apiClient.get(`/menu/categories?keyword=${encodeURIComponent(search)}&page=${page}&size=10&sort=displayOrder`);
                if (!cancelled) {
                    setCategories(data.content);
                    setTotalPages(data.totalPages);
                }
            }
            catch (error) {
                toast.error(error?.response?.data?.message || 'Không thể tải danh mục');
            }
            finally {
                if (!cancelled)
                    setLoading(false);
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
    const handleSave = async (e) => {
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
            }
            else {
                await apiClient.post('/menu/categories', payload);
                toast.success('Đã tạo danh mục mới!');
            }
            setIsModalOpen(false);
            setPage(0);
            setSearch('');
        }
        catch (error) {
            toast.error(error?.response?.data?.message || 'Không thể lưu danh mục');
        }
    };
    const confirmDelete = async () => {
        if (!deletingCategory)
            return;
        try {
            await apiClient.delete(`/menu/categories/${deletingCategory.id}`);
            toast.success('Đã xóa danh mục!');
            setDeletingCategory(null);
            setPage(0);
        }
        catch (error) {
            toast.error(error?.response?.data?.message || 'Không thể xóa danh mục');
        }
    };
    return (_jsxs("div", { className: "space-y-6 max-w-4xl", children: [_jsx(PageHeader, { title: "Danh m\u1EE5c M\u00F3n \u0103n", description: "Ph\u00E2n lo\u1EA1i c\u00E1c d\u00F2ng th\u1EE9c u\u1ED1ng v\u00E0 \u0111\u1ED3 \u0103n \u0111\u1EC3 hi\u1EC3n th\u1ECB g\u1ECDn g\u00E0ng tr\u00EAn menu", actions: _jsx(Button, { onClick: handleOpenAdd, leftIcon: _jsx(Plus, { className: "w-4 h-4" }), children: "Th\u00EAm danh m\u1EE5c" }) }), _jsx("div", { className: "w-full max-w-sm", children: _jsx(SearchInput, { placeholder: "T\u00ECm ki\u1EBFm danh m\u1EE5c...", value: search, onChange: (event) => {
                        setSearch(event.target.value);
                        setPage(0);
                    }, onClear: () => setSearch('') }) }), _jsxs(Card, { children: [_jsx(CardContent, { className: "p-0", children: loading ? (_jsx("div", { className: "p-6 text-sm text-espresso/50", children: "\u0110ang t\u1EA3i danh m\u1EE5c..." })) : categories.length === 0 ? (_jsx(EmptyState, { title: "Kh\u00F4ng c\u00F3 danh m\u1EE5c", description: "Th\u00EAm danh m\u1EE5c \u0111\u1EA7u ti\u00EAn \u0111\u1EC3 b\u1EAFt \u0111\u1EA7u qu\u1EA3n l\u00FD th\u1EF1c \u0111\u01A1n." })) : (_jsxs("table", { className: "w-full text-left text-xs md:text-sm text-espresso", children: [_jsx("thead", { className: "bg-[#FAF6F0] text-espresso/70 font-bold border-b border-[#EDE5DA] uppercase text-[10px] tracking-wider", children: _jsxs("tr", { children: [_jsx("th", { className: "p-4 pl-6", children: "Th\u1EE9 t\u1EF1" }), _jsx("th", { className: "p-4", children: "T\u00EAn danh m\u1EE5c" }), _jsx("th", { className: "p-4", children: "S\u1ED1 l\u01B0\u1EE3ng m\u00F3n" }), _jsx("th", { className: "p-4 pr-6 text-right", children: "Thao t\u00E1c" })] }) }), _jsx("tbody", { className: "divide-y divide-[#F2ECE3]", children: categories.map((cat, idx) => (_jsxs("tr", { className: "hover:bg-[#FAF6F0] transition-colors", children: [_jsxs("td", { className: "p-4 pl-6 font-bold text-espresso/50", children: ["#", idx + 1] }), _jsxs("td", { className: "p-4", children: [_jsx("div", { className: "font-bold text-espresso", children: cat.name }), _jsxs("div", { className: "text-xs text-espresso/50 font-mono", children: ["/", cat.slug] })] }), _jsxs("td", { className: "p-4 font-semibold text-espresso", children: [cat.itemCount || 0, " m\u00F3n"] }), _jsx("td", { className: "p-4 pr-6 text-right", children: _jsxs("div", { className: "flex justify-end gap-1.5", children: [_jsx(Button, { size: "sm", variant: "outline", onClick: () => {
                                                                setEditingCategory(cat);
                                                                setName(cat.name);
                                                                setDescription(cat.description || '');
                                                                setIsModalOpen(true);
                                                            }, children: _jsx(Edit2, { className: "w-3.5 h-3.5" }) }), _jsx(Button, { size: "sm", variant: "destructive", onClick: () => setDeletingCategory(cat), children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] }) })] }, cat.id))) })] })) }), _jsx(Pagination, { currentPage: page + 1, totalPages: totalPages, onPageChange: (nextPage) => setPage(nextPage - 1), className: "px-4" })] }), _jsx(ConfirmDialog, { isOpen: Boolean(deletingCategory), title: "X\u00F3a danh m\u1EE5c", message: `Bạn có chắc muốn xóa danh mục "${deletingCategory?.name}"?`, onClose: () => setDeletingCategory(null), onConfirm: confirmDelete }), _jsx(Modal, { isOpen: isModalOpen, onClose: () => setIsModalOpen(false), title: editingCategory ? 'Sửa danh mục' : 'Thêm danh mục mới', maxWidth: "sm", children: _jsxs("form", { onSubmit: handleSave, className: "space-y-4", children: [_jsx(Input, { label: "T\u00EAn danh m\u1EE5c", placeholder: "V\u00ED d\u1EE5: C\u00E0 ph\u00EA Phin", value: name, onChange: (e) => setName(e.target.value), required: true }), _jsx(Input, { label: "M\u00F4 t\u1EA3 t\u00F3m t\u1EAFt", placeholder: "M\u00F4 t\u1EA3 nh\u00F3m m\u00F3n...", value: description, onChange: (e) => setDescription(e.target.value) }), _jsxs("div", { className: "pt-2 flex justify-end gap-2", children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => setIsModalOpen(false), children: "H\u1EE7y" }), _jsx(Button, { type: "submit", children: "L\u01B0u danh m\u1EE5c" })] })] }) })] }));
}
