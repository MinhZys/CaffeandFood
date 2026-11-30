import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { getRoleLandingPage } from '@/config/roleAccess';
export default function UnauthorizedPage() {
    const user = useAuthStore((state) => state.user);
    const destination = user ? getRoleLandingPage(user.role) : '/login';
    return (_jsxs("div", { className: "min-h-screen bg-cream flex flex-col items-center justify-center p-4 text-center", children: [_jsx("div", { className: "w-20 h-20 rounded-3xl bg-red-100 text-red-600 flex items-center justify-center mx-auto shadow-lg mb-6", children: _jsx(ShieldAlert, { className: "w-10 h-10" }) }), _jsx("h1", { className: "text-4xl font-black text-espresso tracking-tight", children: "403 \u2014 Kh\u00F4ng \u0111\u1EE7 quy\u1EC1n h\u1EA1n" }), _jsx("p", { className: "text-sm text-espresso/60 max-w-sm mt-2 mb-6", children: "T\u00E0i kho\u1EA3n hi\u1EC7n t\u1EA1i c\u1EE7a b\u1EA1n kh\u00F4ng c\u00F3 quy\u1EC1n truy c\u1EADp v\u00E0o ph\u00E2n h\u1EC7 n\u00E0y. Vui l\u00F2ng li\u00EAn h\u1EC7 Qu\u1EA3n l\u00FD qu\u00E1n \u0111\u1EC3 \u0111\u01B0\u1EE3c c\u1EA5p quy\u1EC1n." }), _jsx(Link, { to: destination, children: _jsx(Button, { leftIcon: _jsx(ArrowLeft, { className: "w-4 h-4" }), children: "V\u1EC1 b\u1EA3ng \u0111i\u1EC1u khi\u1EC3n" }) })] }));
}
