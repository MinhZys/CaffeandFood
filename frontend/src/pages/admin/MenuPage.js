import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { SearchInput } from '@/components/ui/SearchInput';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { EmptyState } from '@/components/ui/EmptyState';
import { getMenuCategories, getMenuProducts } from '@/api/menu';
import apiClient from '@/api/client';
import { API_ENDPOINTS } from '@/api/endpoints';
import { formatCurrency } from '@/utils/formatters';
import { toast } from '@/stores/useToastStore';
import { Plus, Edit2 } from 'lucide-react';
const emptyForm = (categoryId = 0) => ({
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
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState(emptyForm());
    const loadMenu = async () => {
        try {
            const [products, loadedCategories] = await Promise.all([
                getMenuProducts(),
                getMenuCategories(),
            ]);
            setItems(products);
            setCategories(loadedCategories);
            setLoadError(null);
        }
        catch {
            setLoadError('Không thể tải thực đơn từ máy chủ.');
            toast.error('Không thể tải thực đơn từ máy chủ.');
        }
        finally {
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
    const saveProduct = async (e) => {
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
            }
            else {
                await apiClient.post(API_ENDPOINTS.MENU.ITEMS, payload);
                toast.success('Đã thêm món vào thực đơn.');
            }
            setIsModalOpen(false);
            await loadMenu();
        }
        catch {
            toast.error('Không thể lưu món ăn. Vui lòng kiểm tra dữ liệu và thử lại.');
        }
    };
    const toggleAvailability = async (item) => {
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
        }
        catch {
            toast.error('Không thể cập nhật trạng thái món.');
        }
    };
    const openAddModal = () => {
        setEditingItem(null);
        setFormData(emptyForm(categories[0]?.id));
        setIsModalOpen(true);
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(PageHeader, { title: "Qu\u1EA3n l\u00FD M\u00F3n \u0103n & \u0110\u1ED3 u\u1ED1ng", description: "D\u1EEF li\u1EC7u th\u1EF1c \u0111\u01A1n \u0111\u01B0\u1EE3c t\u1EA3i tr\u1EF1c ti\u1EBFp t\u1EEB c\u01A1 s\u1EDF d\u1EEF li\u1EC7u.", actions: _jsx(Button, { onClick: openAddModal, leftIcon: _jsx(Plus, { className: "w-4 h-4" }), disabled: categories.length === 0, children: "Th\u00EAm m\u00F3n m\u1EDBi" }) }), _jsxs("div", { className: "flex flex-col sm:flex-row items-center justify-between gap-4", children: [_jsx("div", { className: "w-full sm:w-80", children: _jsx(SearchInput, { placeholder: "T\u00ECm t\u00EAn m\u00F3n \u0103n, \u0111\u1ED3 u\u1ED1ng...", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), onClear: () => setSearchQuery('') }) }), _jsxs("div", { className: "flex items-center gap-2 overflow-x-auto w-full sm:w-auto", children: [_jsx("button", { onClick: () => setSelectedCategory(0), className: `px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${selectedCategory === 0
                                    ? 'bg-terracotta text-white shadow-xs'
                                    : 'bg-white text-espresso/70 hover:bg-cream border border-[#EDE5DA]'}`, children: "T\u1EA5t c\u1EA3" }), categories.map((category) => (_jsx("button", { onClick: () => setSelectedCategory(category.id), className: `px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${selectedCategory === category.id
                                    ? 'bg-terracotta text-white shadow-xs'
                                    : 'bg-white text-espresso/70 hover:bg-cream border border-[#EDE5DA]'}`, children: category.name }, category.id)))] })] }), _jsx(Card, { children: _jsx(CardContent, { className: "p-0", children: isLoading ? (_jsx("p", { className: "p-6 text-sm text-espresso/60", children: "\u0110ang t\u1EA3i th\u1EF1c \u0111\u01A1n..." })) : loadError ? (_jsx("p", { role: "alert", className: "p-6 text-sm text-red-600", children: loadError })) : filteredItems.length === 0 ? (_jsx(EmptyState, { title: "Ch\u01B0a c\u00F3 m\u00F3n \u0103n", description: "Kh\u00F4ng c\u00F3 d\u1EEF li\u1EC7u m\u00F3n \u0103n ph\u00F9 h\u1EE3p trong c\u01A1 s\u1EDF d\u1EEF li\u1EC7u." })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left text-xs md:text-sm text-espresso", children: [_jsx("thead", { className: "bg-[#FAF6F0] text-espresso/70 font-bold border-b border-[#EDE5DA] uppercase text-[10px] tracking-wider", children: _jsxs("tr", { children: [_jsx("th", { className: "p-4 pl-6", children: "M\u00F3n" }), _jsx("th", { className: "p-4", children: "Danh m\u1EE5c" }), _jsx("th", { className: "p-4", children: "Gi\u00E1 b\u00E1n" }), _jsx("th", { className: "p-4", children: "Tr\u1EA1ng th\u00E1i b\u00E1n" }), _jsx("th", { className: "p-4 pr-6 text-right", children: "Thao t\u00E1c" })] }) }), _jsx("tbody", { className: "divide-y divide-[#F2ECE3]", children: filteredItems.map((item) => (_jsxs("tr", { className: "hover:bg-[#FAF6F0] transition-colors", children: [_jsxs("td", { className: "p-4 pl-6", children: [_jsx("div", { className: "font-bold text-espresso", children: item.name }), _jsx("p", { className: "text-xs text-espresso/50 line-clamp-1 max-w-xs mt-0.5", children: item.description })] }), _jsx("td", { className: "p-4 font-medium text-espresso/70", children: categories.find((category) => category.id === item.categoryId)?.name ?? '' }), _jsx("td", { className: "p-4 font-black text-espresso", children: formatCurrency(item.price) }), _jsx("td", { className: "p-4", children: _jsxs("button", { type: "button", onClick: () => void toggleAvailability(item), className: `inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer transition-colors ${item.available
                                                        ? 'bg-sage-light text-sage hover:bg-sage/20'
                                                        : 'bg-red-50 text-red-600 hover:bg-red-100'}`, children: [_jsx("span", { className: `w-2 h-2 rounded-full ${item.available ? 'bg-sage' : 'bg-red-500'}` }), item.available ? 'Đang bán' : 'Tạm hết'] }) }), _jsx("td", { className: "p-4 pr-6 text-right", children: _jsx(Button, { size: "sm", variant: "outline", onClick: () => {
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
                                                    }, children: _jsx(Edit2, { className: "w-3.5 h-3.5" }) }) })] }, item.id))) })] }) })) }) }), _jsx(Modal, { isOpen: isModalOpen, onClose: () => setIsModalOpen(false), title: editingItem ? 'Chỉnh sửa món ăn' : 'Thêm món ăn mới', maxWidth: "md", children: _jsxs("form", { onSubmit: saveProduct, className: "space-y-4", children: [_jsx(Input, { label: "M\u00E3 m\u00F3n", value: formData.code, onChange: (e) => setFormData({ ...formData, code: e.target.value }), required: true }), _jsx(Input, { label: "T\u00EAn m\u00F3n \u0103n / \u0111\u1ED3 u\u1ED1ng", value: formData.name, onChange: (e) => setFormData({ ...formData, name: e.target.value }), required: true }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsx(Select, { label: "Danh m\u1EE5c", value: formData.categoryId, onChange: (e) => setFormData({ ...formData, categoryId: Number(e.target.value) }), options: categories.map((category) => ({ value: category.id, label: category.name })), required: true }), _jsx(Input, { label: "Gi\u00E1 b\u00E1n (VND)", type: "number", min: "0", value: formData.price, onChange: (e) => setFormData({ ...formData, price: Number(e.target.value) }), required: true })] }), _jsx(Input, { label: "Gi\u00E1 v\u1ED1n (VND)", type: "number", min: "0", value: formData.costPrice, onChange: (e) => setFormData({ ...formData, costPrice: Number(e.target.value) }) }), _jsx(Input, { label: "URL h\u00ECnh \u1EA3nh", value: formData.imageUrl, onChange: (e) => setFormData({ ...formData, imageUrl: e.target.value }) }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-espresso/80 uppercase tracking-wider mb-1.5", children: "M\u00F4 t\u1EA3" }), _jsx("textarea", { rows: 3, className: "w-full bg-white border border-[#DDD5CA] rounded-xl text-espresso text-sm p-3 focus:outline-none focus:border-terracotta", value: formData.description, onChange: (e) => setFormData({ ...formData, description: e.target.value }) })] }), _jsxs("label", { className: "flex items-center gap-2 text-sm text-espresso", children: [_jsx("input", { type: "checkbox", checked: formData.available, onChange: (e) => setFormData({ ...formData, available: e.target.checked }) }), "\u0110ang kinh doanh"] }), _jsxs("div", { className: "pt-2 flex justify-end gap-2", children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => setIsModalOpen(false), children: "H\u1EE7y" }), _jsx(Button, { type: "submit", children: editingItem ? 'Lưu thay đổi' : 'Thêm vào thực đơn' })] })] }) })] }));
}
