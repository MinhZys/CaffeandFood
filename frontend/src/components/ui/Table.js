import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '@/utils/cn';
export function Table({ className, children, ...props }) {
    return (_jsx("div", { className: "w-full overflow-x-auto rounded-xl border border-[#EDE5DA]", children: _jsx("table", { className: cn('w-full text-left text-xs md:text-sm text-espresso', className), ...props, children: children }) }));
}
export function TableHeader({ className, children, ...props }) {
    return (_jsx("thead", { className: cn('bg-[#F4EFE6] text-espresso/80 font-bold border-b border-[#EDE5DA] uppercase tracking-wider text-[11px]', className), ...props, children: children }));
}
export function TableBody({ className, children, ...props }) {
    return (_jsx("tbody", { className: cn('divide-y divide-[#F2ECE3] bg-white', className), ...props, children: children }));
}
export function TableRow({ className, children, ...props }) {
    return (_jsx("tr", { className: cn('hover:bg-[#FAF6F0] transition-colors', className), ...props, children: children }));
}
export function TableHead({ className, children, ...props }) {
    return (_jsx("th", { className: cn('p-3.5 font-bold', className), ...props, children: children }));
}
export function TableCell({ className, children, ...props }) {
    return (_jsx("td", { className: cn('p-3.5 align-middle', className), ...props, children: children }));
}
