import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { cn } from '@/utils/cn';
export const Select = React.forwardRef(({ className, label, error, options, children, id, ...props }, ref) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    return (_jsxs("div", { className: "w-full", children: [label && (_jsx("label", { htmlFor: selectId, className: "block text-xs font-semibold text-espresso/80 uppercase tracking-wider mb-1.5", children: label })), _jsx("select", { id: selectId, ref: ref, className: cn('w-full bg-white border border-[#DDD5CA] rounded-xl text-espresso text-sm px-3.5 py-2.5 transition-all focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta cursor-pointer disabled:bg-[#F3EFEA]', error && 'border-red-500', className), ...props, children: options
                    ? options.map((opt) => (_jsx("option", { value: opt.value, children: opt.label }, opt.value)))
                    : children }), error && _jsx("p", { className: "mt-1 text-xs text-red-600 font-medium", children: error })] }));
});
Select.displayName = 'Select';
