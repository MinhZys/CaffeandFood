import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Card } from './Card';
import { cn } from '@/utils/cn';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { motion } from 'motion/react';
export function StatCard({ title, value, icon, change, subtitle, badge, className, }) {
    return (_jsx(motion.div, { whileHover: { y: -2 }, transition: { duration: 0.15 }, children: _jsxs(Card, { className: cn('p-5 relative overflow-hidden', className), children: [_jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("span", { className: "text-xs font-semibold uppercase tracking-wider text-espresso/60", children: title }), _jsx("div", { className: "text-2xl md:text-3xl font-bold text-espresso tracking-tight mt-1.5 truncate", children: value }), change && (_jsxs("div", { className: "flex items-center gap-1.5 mt-2 text-xs", children: [_jsxs("span", { className: cn('inline-flex items-center font-bold px-1.5 py-0.5 rounded-md text-[11px]', change.isPositive !== false
                                                ? 'bg-sage-light text-sage'
                                                : 'bg-red-50 text-red-600'), children: [change.isPositive !== false ? (_jsx(ArrowUpRight, { className: "w-3 h-3 mr-0.5" })) : (_jsx(ArrowDownRight, { className: "w-3 h-3 mr-0.5" })), change.value] }), change.label && _jsx("span", { className: "text-espresso/50", children: change.label })] })), subtitle && !change && (_jsx("p", { className: "text-xs text-espresso/60 mt-1.5 truncate", children: subtitle }))] }), icon && (_jsx("div", { className: "w-11 h-11 rounded-xl bg-cream flex items-center justify-center text-espresso/70 shrink-0 shadow-inner", children: icon }))] }), badge && (_jsx("div", { className: "absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-terracotta/10 text-terracotta", children: badge }))] }) }));
}
