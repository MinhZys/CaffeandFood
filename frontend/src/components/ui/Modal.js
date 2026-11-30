import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';
export function Modal({ isOpen, onClose, title, description, children, maxWidth = 'md', showCloseButton = true, }) {
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isOpen)
                onClose();
        };
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            window.addEventListener('keydown', handleKeyDown);
        }
        return () => {
            document.body.style.overflow = 'unset';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);
    const maxW = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
        '2xl': 'max-w-2xl',
    };
    return (_jsx(AnimatePresence, { children: isOpen && (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.2 }, onClick: onClose, className: "fixed inset-0 bg-espresso/60 backdrop-blur-xs" }), _jsxs(motion.div, { initial: { opacity: 0, scale: 0.95, y: 10 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.95, y: 10 }, transition: { duration: 0.2, ease: 'easeOut' }, className: cn('relative w-full bg-white rounded-2xl shadow-2xl border border-[#EDE5DA] z-10 overflow-hidden flex flex-col max-h-[90vh]', maxW[maxWidth]), children: [(title || showCloseButton) && (_jsxs("div", { className: "flex items-center justify-between p-5 border-b border-[#F0E9DF]", children: [_jsxs("div", { children: [title && _jsx("h3", { className: "font-bold text-lg text-espresso", children: title }), description && _jsx("p", { className: "text-xs text-espresso/60 mt-0.5", children: description })] }), showCloseButton && (_jsx("button", { onClick: onClose, className: "p-1.5 text-espresso/40 hover:text-espresso hover:bg-cream rounded-lg transition-colors cursor-pointer", children: _jsx(X, { className: "w-5 h-5" }) }))] })), _jsx("div", { className: "p-5 overflow-y-auto", children: children })] })] })) }));
}
