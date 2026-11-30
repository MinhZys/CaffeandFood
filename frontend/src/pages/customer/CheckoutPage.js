import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '@/stores/useCartStore';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { formatCurrency } from '@/utils/formatters';
import { ArrowLeft, CheckCircle2, QrCode, Banknote } from 'lucide-react';
import { toast } from '@/stores/useToastStore';
import { useOrderStore } from '@/stores/useOrderStore';
export default function CheckoutPage() {
    const navigate = useNavigate();
    const { items, currentTable, clearCart, getSubtotal } = useCartStore();
    const subtotal = getSubtotal();
    const [paymentMethod, setPaymentMethod] = useState('QR_TRANSFER');
    const [orderNote, setOrderNote] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { addOrder } = useOrderStore();
    const handleConfirmOrder = () => {
        setIsSubmitting(true);
        window.setTimeout(() => {
            const order = addOrder(items, currentTable, paymentMethod, orderNote);
            clearCart();
            toast.success('Đã ghi nhận đơn hàng thành công!');
            navigate(`/order/${order.orderCode}`);
        }, 300);
    };
    if (items.length === 0) {
        return (_jsxs("div", { className: "max-w-xl mx-auto py-12 text-center", children: [_jsx("p", { className: "text-sm font-semibold text-espresso", children: "Gi\u1ECF h\u00E0ng \u0111ang tr\u1ED1ng" }), _jsx(Button, { className: "mt-4", onClick: () => navigate('/menu'), children: "Quay l\u1EA1i th\u1EF1c \u0111\u01A1n" })] }));
    }
    return (_jsxs("div", { className: "space-y-6 max-w-xl mx-auto", children: [_jsxs(Link, { to: "/cart", className: "inline-flex items-center gap-1.5 text-xs font-bold text-espresso/70 hover:text-espresso", children: [_jsx(ArrowLeft, { className: "w-4 h-4" }), "Quay l\u1EA1i gi\u1ECF h\u00E0ng"] }), _jsxs("div", { children: [_jsx("h1", { className: "text-xl font-black text-espresso", children: "X\u00E1c nh\u1EADn \u0111\u1EB7t m\u00F3n" }), _jsx("p", { className: "text-xs text-espresso/60 mt-1", children: "Ki\u1EC3m tra th\u00F4ng tin b\u00E0n v\u00E0 ph\u01B0\u01A1ng th\u1EE9c thanh to\u00E1n tr\u01B0\u1EDBc khi \u0111\u1EB7t m\u00F3n." })] }), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Th\u00F4ng tin nh\u1EADn m\u00F3n" }) }), _jsxs(CardContent, { className: "space-y-3", children: [_jsx("div", { className: "flex items-center justify-between p-3 bg-cream rounded-xl border border-[#EDE5DA]", children: _jsxs("div", { children: [_jsx("div", { className: "text-xs text-espresso/60", children: "V\u1ECB tr\u00ED b\u00E0n" }), _jsx("div", { className: "text-sm font-bold text-espresso", children: currentTable ? `${currentTable.name} (Tầng ${currentTable.floor})` : 'Chưa xác định' })] }) }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-bold text-espresso uppercase tracking-wider mb-1.5", children: "L\u1EDDi nh\u1EAFn cho qu\u1EA7y" }), _jsx("input", { type: "text", placeholder: "V\u00ED d\u1EE5: \u00CDt ng\u1ECDt, kh\u00F4ng \u0111\u00E1...", value: orderNote, onChange: (e) => setOrderNote(e.target.value), className: "w-full bg-cream border border-[#DDD5CA] rounded-xl text-xs p-3 text-espresso focus:outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta" })] })] })] }), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Ph\u01B0\u01A1ng th\u1EE9c thanh to\u00E1n" }) }), _jsxs(CardContent, { className: "space-y-2.5", children: [_jsxs("button", { type: "button", onClick: () => setPaymentMethod('QR_TRANSFER'), className: `w-full p-4 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${paymentMethod === 'QR_TRANSFER'
                                    ? 'border-terracotta bg-terracotta-light text-espresso font-bold'
                                    : 'border-[#EDE5DA] bg-white text-espresso/70 hover:bg-cream'}`, children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 rounded-xl bg-white border border-[#EDE5DA] flex items-center justify-center text-terracotta", children: _jsx(QrCode, { className: "w-5 h-5" }) }), _jsxs("div", { children: [_jsx("div", { className: "text-sm font-bold text-espresso", children: "Chuy\u1EC3n kho\u1EA3n / QR" }), _jsx("div", { className: "text-xs text-espresso/60 font-normal", children: "Thanh to\u00E1n b\u1EB1ng m\u00E3 QR ho\u1EB7c v\u00ED ng\u00E2n h\u00E0ng" })] })] }), paymentMethod === 'QR_TRANSFER' && (_jsx(CheckCircle2, { className: "w-5 h-5 text-terracotta" }))] }), _jsxs("button", { type: "button", onClick: () => setPaymentMethod('CASH'), className: `w-full p-4 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${paymentMethod === 'CASH'
                                    ? 'border-terracotta bg-terracotta-light text-espresso font-bold'
                                    : 'border-[#EDE5DA] bg-white text-espresso/70 hover:bg-cream'}`, children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 rounded-xl bg-white border border-[#EDE5DA] flex items-center justify-center text-espresso", children: _jsx(Banknote, { className: "w-5 h-5" }) }), _jsxs("div", { children: [_jsx("div", { className: "text-sm font-bold text-espresso", children: "Thanh to\u00E1n ti\u1EC1n m\u1EB7t" }), _jsx("div", { className: "text-xs text-espresso/60 font-normal", children: "Thanh to\u00E1n t\u1EA1i qu\u1EA7y sau khi ho\u00E0n t\u1EA5t d\u00F9ng b\u1EEFa" })] })] }), paymentMethod === 'CASH' && (_jsx(CheckCircle2, { className: "w-5 h-5 text-terracotta" }))] })] })] }), _jsxs(Card, { className: "p-5 space-y-3", children: [_jsx("div", { className: "space-y-2", children: items.map((item) => (_jsxs("div", { className: "flex justify-between text-xs text-espresso/70", children: [_jsxs("span", { children: [item.menuItem.name, " x", item.quantity] }), _jsx("span", { className: "font-semibold text-espresso", children: formatCurrency(item.totalPrice) })] }, item.cartItemId))) }), _jsxs("div", { className: "pt-3 border-t border-[#EDE5DA] flex items-center justify-between", children: [_jsx("span", { className: "text-sm font-bold text-espresso", children: "T\u1ED5ng ti\u1EC1n" }), _jsx("span", { className: "text-xl font-black text-terracotta", children: formatCurrency(subtotal) })] }), _jsx(Button, { size: "lg", className: "w-full mt-2", onClick: handleConfirmOrder, isLoading: isSubmitting, children: "X\u00E1c nh\u1EADn \u0111\u1EB7t m\u00F3n" })] })] }));
}
