import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '@/utils/cn';
export function Skeleton({ className, variant = 'rounded', ...props }) {
    const variants = {
        rectangular: 'rounded-none',
        circular: 'rounded-full',
        rounded: 'rounded-xl',
    };
    return (_jsx("div", { className: cn('animate-pulse bg-[#E8E0D5]', variants[variant], className), ...props }));
}
