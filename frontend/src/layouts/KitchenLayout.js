import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { ChefHat, ArrowLeft, Clock } from 'lucide-react';
import { formatTime } from '@/utils/formatters';
import { useAuthStore } from '@/stores/useAuthStore';
import { Link as RouterLink } from 'react-router-dom';
export function KitchenLayout() {
    const user = useAuthStore((state) => state.user);
    const [currentTime, setCurrentTime] = useState(new Date());
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);
    return (_jsxs("div", { className: "min-h-screen bg-[#2A1D17] text-white flex flex-col select-none", children: [_jsxs("header", { className: "h-16 bg-[#1F140E] border-b border-white/10 px-4 md:px-6 flex items-center justify-between sticky top-0 z-30", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsxs(RouterLink, { to: user ? (user.role === 'KITCHEN' ? '/kitchen' : '/admin/dashboard') : '/login', className: "p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-xl transition-colors flex items-center gap-2 text-xs font-semibold", children: [_jsx(ArrowLeft, { className: "w-4 h-4" }), _jsx("span", { className: "hidden sm:inline", children: "Qu\u1EA3n tr\u1ECB" })] }), _jsx("div", { className: "h-6 w-px bg-white/20" }), _jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("div", { className: "w-9 h-9 rounded-xl bg-terracotta flex items-center justify-center text-white shadow-md", children: _jsx(ChefHat, { className: "w-5 h-5" }) }), _jsxs("div", { children: [_jsx("h1", { className: "font-extrabold text-base md:text-lg tracking-tight", children: "KITCHEN DISPLAY SYSTEM" }), _jsx("p", { className: "text-[10px] text-white/50 uppercase tracking-widest font-semibold", children: "M\u00E0n h\u00ECnh \u0111i\u1EC1u ph\u1ED1i ch\u1EBF bi\u1EBFn" })] })] })] }), _jsxs("div", { className: "flex items-center gap-2 bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-xl", children: [_jsx(Clock, { className: "w-4 h-4 text-honey animate-pulse" }), _jsx("span", { className: "font-mono text-sm md:text-base font-bold text-honey tracking-wider", children: formatTime(currentTime) })] })] }), _jsx("main", { className: "flex-1 p-4 md:p-6 overflow-y-auto", children: _jsx(Outlet, {}) })] }));
}
