import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/utils/cn';
import { Loader2 } from 'lucide-react';
export const Button = React.forwardRef(({ className, variant = 'primary', size = 'md', isLoading = false, leftIcon, rightIcon, children, disabled, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer';
    const variants = {
        primary: 'bg-terracotta text-white hover:bg-terracotta-hover focus:ring-terracotta shadow-sm hover:shadow active:shadow-inner',
        terracotta: 'bg-terracotta text-white hover:bg-terracotta-hover focus:ring-terracotta shadow-sm',
        secondary: 'bg-espresso text-cream hover:bg-espresso-light focus:ring-espresso shadow-sm',
        outline: 'border border-[#D4C9BC] bg-white text-espresso hover:bg-cream hover:border-terracotta focus:ring-terracotta',
        ghost: 'text-espresso hover:bg-cream hover:text-terracotta focus:ring-terracotta',
        destructive: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-sm',
    };
    const sizes = {
        sm: 'text-xs px-3 py-1.5 gap-1.5',
        md: 'text-sm px-4 py-2.5 gap-2',
        lg: 'text-base px-6 py-3 gap-2.5 font-semibold',
        icon: 'p-2.5 w-10 h-10',
    };
    return (_jsxs(motion.button, { ref: ref, whileTap: { scale: disabled || isLoading ? 1 : 0.97 }, whileHover: { scale: disabled || isLoading ? 1 : 1.01 }, transition: { duration: 0.15 }, disabled: disabled || isLoading, className: cn(baseStyles, variants[variant], sizes[size], className), ...props, children: [isLoading && _jsx(Loader2, { className: "w-4 h-4 animate-spin" }), !isLoading && leftIcon && _jsx("span", { className: "inline-flex shrink-0", children: leftIcon }), children, !isLoading && rightIcon && _jsx("span", { className: "inline-flex shrink-0", children: rightIcon })] }));
});
Button.displayName = 'Button';
