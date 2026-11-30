import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Coffee, ArrowLeft } from 'lucide-react';
export default function NotFoundPage() {
    return (_jsxs("div", { className: "min-h-screen bg-cream flex flex-col items-center justify-center p-4 text-center", children: [_jsx("div", { className: "w-20 h-20 rounded-3xl bg-espresso text-honey flex items-center justify-center mx-auto shadow-xl mb-6", children: _jsx(Coffee, { className: "w-10 h-10" }) }), _jsx("h1", { className: "text-6xl font-black text-espresso tracking-tight", children: "404" }), _jsx("h2", { className: "text-xl font-bold text-espresso mt-2", children: "Trang kh\u00F4ng t\u1ED3n t\u1EA1i" }), _jsx("p", { className: "text-sm text-espresso/60 max-w-sm mt-1 mb-6", children: "C\u00F3 v\u1EBB nh\u01B0 \u0111\u01B0\u1EDDng d\u1EABn n\u00E0y \u0111\u00E3 b\u1ECB \u0111\u1ED5i ho\u1EB7c kh\u00F4ng c\u00F2n t\u1ED3n t\u1EA1i trong th\u1EF1c \u0111\u01A1n c\u1EE7a qu\u00E1n." }), _jsx(Link, { to: "/menu", children: _jsx(Button, { leftIcon: _jsx(ArrowLeft, { className: "w-4 h-4" }), children: "Quay l\u1EA1i th\u1EF1c \u0111\u01A1n" }) })] }));
}
