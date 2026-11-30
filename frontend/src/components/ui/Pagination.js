import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from './Button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
export function Pagination({ currentPage, totalPages, onPageChange, className, }) {
    if (totalPages <= 1)
        return null;
    return (_jsxs("div", { className: cn('flex items-center justify-between gap-4 py-3', className), children: [_jsxs("span", { className: "text-xs text-espresso/60 font-medium", children: ["Trang ", _jsx("span", { className: "font-bold text-espresso", children: currentPage }), " / ", totalPages] }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsxs(Button, { variant: "outline", size: "sm", onClick: () => onPageChange(currentPage - 1), disabled: currentPage <= 1, children: [_jsx(ChevronLeft, { className: "w-4 h-4" }), "Tr\u01B0\u1EDBc"] }), _jsxs(Button, { variant: "outline", size: "sm", onClick: () => onPageChange(currentPage + 1), disabled: currentPage >= totalPages, children: ["Sau", _jsx(ChevronRight, { className: "w-4 h-4" })] })] })] }));
}
