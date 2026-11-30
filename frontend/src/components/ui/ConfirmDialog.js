import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Modal } from './Modal';
import { Button } from './Button';
import { AlertCircle } from 'lucide-react';
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Xác nhận', cancelLabel = 'Hủy bỏ', variant = 'danger', isLoading = false, }) {
    return (_jsx(Modal, { isOpen: isOpen, onClose: onClose, maxWidth: "sm", showCloseButton: false, children: _jsxs("div", { className: "flex flex-col items-center text-center", children: [_jsx("div", { className: "w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-4", children: _jsx(AlertCircle, { className: "w-6 h-6" }) }), _jsx("h3", { className: "font-bold text-lg text-espresso mb-1.5", children: title }), _jsx("p", { className: "text-xs text-espresso/70 mb-6 leading-relaxed", children: message }), _jsxs("div", { className: "flex items-center gap-3 w-full", children: [_jsx(Button, { variant: "outline", className: "flex-1", onClick: onClose, disabled: isLoading, children: cancelLabel }), _jsx(Button, { variant: variant === 'danger' ? 'destructive' : 'primary', className: "flex-1", onClick: onConfirm, isLoading: isLoading, children: confirmLabel })] })] }) }));
}
