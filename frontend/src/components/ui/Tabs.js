import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '@/utils/cn';
export function Tabs({ tabs, activeTab, onChange, className }) {
    return (_jsx("div", { className: cn('flex items-center gap-1.5 border-b border-[#EDE5DA] pb-px overflow-x-auto no-scrollbar', className), children: tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (_jsxs("button", { onClick: () => onChange(tab.id), className: cn('flex items-center gap-2 px-4 py-2.5 text-xs md:text-sm font-semibold rounded-t-xl transition-all cursor-pointer whitespace-nowrap -mb-px border-b-2', isActive
                    ? 'border-terracotta text-terracotta bg-white shadow-xs'
                    : 'border-transparent text-espresso/60 hover:text-espresso hover:bg-white/40'), children: [tab.icon && _jsx("span", { className: "w-4 h-4", children: tab.icon }), _jsx("span", { children: tab.label }), tab.count !== undefined && (_jsx("span", { className: cn('text-[10px] font-bold px-2 py-0.5 rounded-full', isActive ? 'bg-terracotta-light text-terracotta' : 'bg-[#EAE2D7] text-espresso/70'), children: tab.count }))] }, tab.id));
        }) }));
}
