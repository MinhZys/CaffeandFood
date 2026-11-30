import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '@/utils/cn';
import { Button } from './Button';
export function EmptyState({ icon, title, description, actionLabel, onAction, className, }) {
    return (_jsxs("div", { className: cn('flex flex-col items-center justify-center p-8 md:p-12 text-center rounded-2xl border border-dashed border-[#DDD5CA] bg-white/50', className), children: [icon && (_jsx("div", { className: "w-14 h-14 rounded-2xl bg-cream flex items-center justify-center text-espresso/40 mb-4 shadow-inner", children: icon })), _jsx("h4", { className: "text-base font-bold text-espresso mb-1", children: title }), description && _jsx("p", { className: "text-xs md:text-sm text-espresso/60 max-w-sm mb-5", children: description }), actionLabel && onAction && (_jsx(Button, { onClick: onAction, size: "sm", children: actionLabel }))] }));
}
