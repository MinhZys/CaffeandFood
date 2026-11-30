import { create } from 'zustand';
export const useToastStore = create((set) => ({
    toasts: [],
    addToast: (toast) => {
        const id = Math.random().toString(36).substring(2, 9);
        const newToast = { ...toast, id };
        set((state) => ({ toasts: [...state.toasts, newToast] }));
        const duration = toast.duration ?? 4000;
        if (duration > 0) {
            setTimeout(() => {
                set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
            }, duration);
        }
    },
    removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
// Shortcut helper
export const toast = {
    success: (message, title = 'Thành công') => useToastStore.getState().addToast({ type: 'success', title, message }),
    error: (message, title = 'Có lỗi xảy ra') => useToastStore.getState().addToast({ type: 'error', title, message }),
    warning: (message, title = 'Cảnh báo') => useToastStore.getState().addToast({ type: 'warning', title, message }),
    info: (message, title = 'Thông báo') => useToastStore.getState().addToast({ type: 'info', title, message }),
};
