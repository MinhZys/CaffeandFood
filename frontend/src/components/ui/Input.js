import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { cn } from '@/utils/cn';
export const Input = React.forwardRef(({ className, label, error, helperText, leftIcon, rightIcon, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    return (_jsxs("div", { className: "w-full", children: [label && (_jsx("label", { htmlFor: inputId, className: "block text-xs font-semibold text-espresso/80 uppercase tracking-wider mb-1.5", children: label })), _jsxs("div", { className: "relative flex items-center", children: [leftIcon && (_jsx("div", { className: "absolute left-3.5 text-espresso/40 pointer-events-none flex items-center justify-center", children: leftIcon })), _jsx("input", { id: inputId, ref: ref, className: cn('w-full bg-white border border-[#DDD5CA] rounded-xl text-espresso text-sm px-3.5 py-2.5 placeholder:text-espresso/40 transition-all focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta disabled:bg-[#F3EFEA] disabled:opacity-60', leftIcon && 'pl-10', rightIcon && 'pr-10', error && 'border-red-500 focus:border-red-500 focus:ring-red-100', className), ...props }), rightIcon && (_jsx("div", { className: "absolute right-3.5 text-espresso/40 flex items-center justify-center", children: rightIcon }))] }), error && _jsx("p", { className: "mt-1 text-xs text-red-600 font-medium", children: error }), helperText && !error && _jsx("p", { className: "mt-1 text-xs text-espresso/60", children: helperText })] }));
});
Input.displayName = 'Input';
