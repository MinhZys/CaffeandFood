import { create } from 'zustand';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  duration?: number;
}

interface ToastState {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastItem = { ...toast, id };
    set((state) => ({ toasts: [...state.toasts, newToast] }));

    const duration = toast.duration ?? 4000;
    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
      }, duration);
    }
  },
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

// Shortcut helper
export const toast = {
  success: (message: string, title = 'Thành công') =>
    useToastStore.getState().addToast({ type: 'success', title, message }),
  error: (message: string, title = 'Có lỗi xảy ra') =>
    useToastStore.getState().addToast({ type: 'error', title, message }),
  warning: (message: string, title = 'Cảnh báo') =>
    useToastStore.getState().addToast({ type: 'warning', title, message }),
  info: (message: string, title = 'Thông báo') =>
    useToastStore.getState().addToast({ type: 'info', title, message }),
};
