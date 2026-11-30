import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { SearchInput } from '@/components/ui/SearchInput';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency } from '@/utils/formatters';
import { useCartStore } from '@/stores/useCartStore';
import { toast } from '@/stores/useToastStore';
import { Plus, Check, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getMenuCategories, getMenuProducts } from '@/api/menu';
export default function MenuPage() {
    const { token } = useParams();
    const { setTableByToken, currentTable, addItem } = useCartStore();
    const [selectedCategory, setSelectedCategory] = useState(0); // 0 = Tất cả
    const [searchQuery, setSearchQuery] = useState('');
    const [activeItem, setActiveItem] = useState(null);
    const [categories, setCategories] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    // Lựa chọn khi mở modal chi tiết món
    const [selectedSize, setSelectedSize] = useState(undefined);
    const [selectedToppings, setSelectedToppings] = useState([]);
    const [itemNote, setItemNote] = useState('');
    const [itemQuantity, setItemQuantity] = useState(1);
    // Tự động nhận diện bàn từ QR token
    useEffect(() => {
        if (token) {
            setTableByToken(token);
        }
    }, [token, setTableByToken]);
    useEffect(() => {
        let cancelled = false;
        Promise.all([getMenuCategories(), getMenuProducts()])
            .then(([loadedCategories, loadedItems]) => {
            if (cancelled)
                return;
            setCategories(loadedCategories.filter((category) => category.active !== false));
            setMenuItems(loadedItems);
        })
            .catch(() => {
            if (!cancelled)
                setLoadError('Không thể tải thực đơn từ máy chủ.');
        })
            .finally(() => {
            if (!cancelled)
                setIsLoading(false);
        });
        return () => {
            cancelled = true;
        };
    }, []);
    // Lọc món ăn
    const filteredItems = useMemo(() => {
        return menuItems.filter((item) => {
            const matchCategory = selectedCategory === 0 || item.categoryId === selectedCategory;
            const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.description.toLowerCase().includes(searchQuery.toLowerCase());
            return matchCategory && matchSearch;
        });
    }, [menuItems, selectedCategory, searchQuery]);
    const handleOpenItemModal = (item) => {
        if (!item.available)
            return;
        setActiveItem(item);
        setSelectedSize(item.sizes && item.sizes.length > 0 ? item.sizes[0] : undefined);
        setSelectedToppings([]);
        setItemNote('');
        setItemQuantity(1);
    };
    const handleAddToCart = () => {
        if (!activeItem)
            return;
        addItem(activeItem, {
            size: selectedSize,
            toppings: selectedToppings,
            note: itemNote,
            quantity: itemQuantity,
        });
        toast.success(`Đã thêm "${activeItem.name}" vào giỏ hàng!`);
        setActiveItem(null);
    };
    const toggleTopping = (topping) => {
        if (selectedToppings.some((t) => t.id === topping.id)) {
            setSelectedToppings(selectedToppings.filter((t) => t.id !== topping.id));
        }
        else {
            setSelectedToppings([...selectedToppings, topping]);
        }
    };
    // Tính tổng tiền món đang chọn trong modal
    const modalItemTotalPrice = useMemo(() => {
        if (!activeItem)
            return 0;
        const sizeDelta = selectedSize?.priceDelta || 0;
        const toppingsDelta = selectedToppings.reduce((s, t) => s + t.priceDelta, 0);
        return (activeItem.price + sizeDelta + toppingsDelta) * itemQuantity;
    }, [activeItem, selectedSize, selectedToppings, itemQuantity]);
    return (_jsxs("div", { className: "space-y-6", children: [currentTable && (_jsxs("div", { className: "bg-white p-4 rounded-2xl border border-[#EDE5DA] shadow-xs flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("span", { className: "text-xs text-espresso/60 font-medium", children: "B\u1EA1n \u0111ang ng\u1ED3i t\u1EA1i" }), _jsxs("div", { className: "text-sm md:text-base font-bold text-espresso flex items-center gap-2", children: [_jsx("span", { children: currentTable.name }), _jsxs("span", { className: "text-xs font-normal text-espresso/60", children: ["(T\u1EA7ng ", currentTable.floor, ")"] })] })] }), _jsx(Link, { to: "/cart", children: _jsx(Button, { size: "sm", variant: "outline", children: "Xem \u0111\u01A1n b\u00E0n n\u00E0y" }) })] })), _jsx("div", { children: _jsx(SearchInput, { placeholder: "T\u00ECm c\u00E0 ph\u00EA mu\u1ED1i, macchiato, croissant...", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), onClear: () => setSearchQuery('') }) }), _jsxs("div", { className: "flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar", children: [_jsx("button", { onClick: () => setSelectedCategory(0), className: `px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${selectedCategory === 0
                            ? 'bg-terracotta text-white shadow-sm'
                            : 'bg-white text-espresso/70 hover:bg-[#F2ECE3] border border-[#EDE5DA]'}`, children: "T\u1EA5t c\u1EA3 m\u00F3n" }), categories.map((cat) => (_jsx("button", { onClick: () => setSelectedCategory(cat.id), className: `px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${selectedCategory === cat.id
                            ? 'bg-terracotta text-white shadow-sm'
                            : 'bg-white text-espresso/70 hover:bg-[#F2ECE3] border border-[#EDE5DA]'}`, children: cat.name }, cat.id)))] }), isLoading ? (_jsx("p", { className: "py-12 text-center text-sm text-espresso/60", children: "\u0110ang t\u1EA3i th\u1EF1c \u0111\u01A1n..." })) : loadError ? (_jsx("p", { role: "alert", className: "py-12 text-center text-sm text-red-600", children: loadError })) : filteredItems.length === 0 ? (_jsxs("div", { className: "text-center py-12 bg-white rounded-2xl border border-dashed border-[#DDD5CA]", children: [_jsx("p", { className: "text-sm font-semibold text-espresso", children: "Kh\u00F4ng t\u00ECm th\u1EA5y m\u00F3n \u0103n ph\u00F9 h\u1EE3p" }), _jsx("p", { className: "text-xs text-espresso/50 mt-1", children: "H\u00E3y th\u1EED t\u00ECm t\u1EEB kh\u00F3a kh\u00E1c" })] })) : (_jsx(motion.div, { layout: true, className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4", children: _jsx(AnimatePresence, { children: filteredItems.map((item) => (_jsxs(motion.div, { layout: true, initial: { opacity: 0, y: 15 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, scale: 0.95 }, transition: { duration: 0.2 }, onClick: () => handleOpenItemModal(item), className: `bg-white rounded-2xl border border-[#EDE5DA] overflow-hidden flex flex-col justify-between group cursor-pointer transition-all hover:shadow-md hover:border-terracotta/40 ${!item.available ? 'opacity-60 cursor-not-allowed' : ''}`, children: [_jsxs("div", { className: "relative aspect-4/3 w-full bg-[#EAE2D7] overflow-hidden", children: [item.imageUrl && (_jsx("img", { src: item.imageUrl, alt: item.name, className: "w-full h-full object-cover transition-transform duration-300 group-hover:scale-105", loading: "lazy" })), item.isPopular && (_jsxs("div", { className: "absolute top-2.5 left-2.5 bg-honey text-espresso text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm", children: [_jsx(Sparkles, { className: "w-3 h-3" }), "Y\u00CAU TH\u00CDCH"] })), !item.available && (_jsx("div", { className: "absolute inset-0 bg-espresso/60 backdrop-blur-xs flex items-center justify-center", children: _jsx("span", { className: "bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md", children: "T\u1EA1m h\u1EBFt h\u00E0ng" }) }))] }), _jsxs("div", { className: "p-4 flex-1 flex flex-col justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-bold text-sm md:text-base text-espresso group-hover:text-terracotta transition-colors", children: item.name }), _jsx("p", { className: "text-xs text-espresso/60 line-clamp-2 mt-1 leading-relaxed", children: item.description })] }), _jsxs("div", { className: "flex items-center justify-between pt-3 mt-3 border-t border-[#F2ECE3]", children: [_jsx("div", { className: "font-extrabold text-sm md:text-base text-espresso", children: formatCurrency(item.price) }), item.available && (_jsx("button", { onClick: (e) => {
                                                    e.stopPropagation();
                                                    handleOpenItemModal(item);
                                                }, className: "w-8 h-8 rounded-xl bg-terracotta-light text-terracotta hover:bg-terracotta hover:text-white flex items-center justify-center transition-colors cursor-pointer", title: "Th\u00EAm m\u00F3n", children: _jsx(Plus, { className: "w-4 h-4" }) }))] })] })] }, item.id))) }) })), activeItem && (_jsx(Modal, { isOpen: !!activeItem, onClose: () => setActiveItem(null), title: activeItem.name, description: formatCurrency(activeItem.price), children: _jsxs("div", { className: "space-y-5", children: [_jsx("div", { className: "aspect-16/9 rounded-xl overflow-hidden bg-cream", children: activeItem.imageUrl && (_jsx("img", { src: activeItem.imageUrl, alt: activeItem.name, className: "w-full h-full object-cover" })) }), _jsx("p", { className: "text-xs text-espresso/70 leading-relaxed", children: activeItem.description }), activeItem.sizes && activeItem.sizes.length > 0 && (_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-bold text-espresso uppercase tracking-wider mb-2", children: "Ch\u1ECDn k\u00EDch c\u1EE1 (Size)" }), _jsx("div", { className: "grid grid-cols-2 gap-2", children: activeItem.sizes.map((s) => (_jsxs("button", { type: "button", onClick: () => setSelectedSize(s), className: `p-3 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${selectedSize?.id === s.id
                                            ? 'border-terracotta bg-terracotta-light text-espresso font-bold'
                                            : 'border-[#EDE5DA] bg-white text-espresso/70 hover:bg-cream'}`, children: [_jsx("span", { children: s.name }), _jsx("span", { className: "font-semibold text-terracotta", children: s.priceDelta > 0 ? `+${formatCurrency(s.priceDelta)}` : 'Tiêu chuẩn' })] }, s.id))) })] })), activeItem.toppings && activeItem.toppings.length > 0 && (_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-bold text-espresso uppercase tracking-wider mb-2", children: "Topping & T\u00F9y ch\u1ECDn th\u00EAm" }), _jsx("div", { className: "space-y-1.5", children: activeItem.toppings.map((top) => {
                                        const isChecked = selectedToppings.some((t) => t.id === top.id);
                                        return (_jsxs("button", { type: "button", onClick: () => toggleTopping(top), className: `w-full p-2.5 px-3 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${isChecked
                                                ? 'border-terracotta bg-terracotta-light text-espresso font-bold'
                                                : 'border-[#EDE5DA] bg-white text-espresso/70 hover:bg-cream'}`, children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: `w-4 h-4 rounded-md border flex items-center justify-center ${isChecked
                                                                ? 'bg-terracotta border-terracotta text-white'
                                                                : 'border-[#DDD5CA]'}`, children: isChecked && _jsx(Check, { className: "w-3 h-3" }) }), _jsx("span", { children: top.name })] }), _jsxs("span", { className: "font-semibold text-terracotta", children: ["+", formatCurrency(top.priceDelta)] })] }, top.id));
                                    }) })] })), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-bold text-espresso uppercase tracking-wider mb-1.5", children: "Ghi ch\u00FA cho qu\u1EA7y pha ch\u1EBF" }), _jsx("input", { type: "text", placeholder: "V\u00ED d\u1EE5: \u00CDt ng\u1ECDt, kh\u00F4ng \u0111\u00E1, mang v\u1EC1...", value: itemNote, onChange: (e) => setItemNote(e.target.value), className: "w-full bg-cream border border-[#DDD5CA] rounded-xl text-xs p-3 text-espresso focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta" })] }), _jsxs("div", { className: "pt-3 border-t border-[#EDE5DA] flex items-center justify-between gap-4", children: [_jsxs("div", { className: "flex items-center border border-[#DDD5CA] rounded-xl bg-cream p-1", children: [_jsx("button", { type: "button", onClick: () => setItemQuantity(Math.max(1, itemQuantity - 1)), className: "w-8 h-8 rounded-lg bg-white text-espresso font-bold hover:bg-cream text-sm flex items-center justify-center shadow-xs cursor-pointer", children: "-" }), _jsx("span", { className: "w-9 text-center font-bold text-sm text-espresso", children: itemQuantity }), _jsx("button", { type: "button", onClick: () => setItemQuantity(itemQuantity + 1), className: "w-8 h-8 rounded-lg bg-white text-espresso font-bold hover:bg-cream text-sm flex items-center justify-center shadow-xs cursor-pointer", children: "+" })] }), _jsxs(Button, { variant: "primary", className: "flex-1", onClick: handleAddToCart, children: ["Th\u00EAm \u2022 ", formatCurrency(modalItemTotalPrice)] })] })] }) }))] }));
}
