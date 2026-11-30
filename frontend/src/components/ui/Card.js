import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '@/utils/cn';
export function Card({ className, children, ...props }) {
    return (_jsx("div", { className: cn('bg-white rounded-2xl border border-[#EDE5DA] shadow-[0_2px_8px_-2px_rgba(58,36,27,0.05)] overflow-hidden transition-all', className), ...props, children: children }));
}
export function CardHeader({ className, children, ...props }) {
    return (_jsx("div", { className: cn('p-5 border-b border-[#F0E9DF]', className), ...props, children: children }));
}
export function CardTitle({ className, children, ...props }) {
    return (_jsx("h3", { className: cn('font-bold text-espresso text-base md:text-lg tracking-tight', className), ...props, children: children }));
}
export function CardDescription({ className, children, ...props }) {
    return (_jsx("p", { className: cn('text-xs md:text-sm text-espresso/60 mt-1', className), ...props, children: children }));
}
export function CardContent({ className, children, ...props }) {
    return (_jsx("div", { className: cn('p-5', className), ...props, children: children }));
}
export function CardFooter({ className, children, ...props }) {
    return (_jsx("div", { className: cn('p-5 pt-0 flex items-center', className), ...props, children: children }));
}
