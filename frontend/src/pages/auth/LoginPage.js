import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Coffee, Lock, User as UserIcon } from 'lucide-react';
import { toast } from '@/stores/useToastStore';
import { motion } from 'motion/react';
import { getRoleLandingPage } from '@/config/roleAccess';
export default function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuthStore();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const user = await login(username, password);
            toast.success(`Đăng nhập thành công! Xin chào ${user.fullName}`);
            navigate(getRoleLandingPage(user.role));
        }
        catch (error) {
            const message = error?.response?.data?.message || 'Không thể đăng nhập. Kiểm tra tài khoản và mật khẩu.';
            toast.error(message);
        }
        finally {
            setIsLoading(false);
        }
    };
    return (_jsx("div", { className: "min-h-screen bg-cream flex items-center justify-center p-4", children: _jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3 }, className: "w-full max-w-md", children: _jsxs("div", { className: "bg-white rounded-3xl border border-[#EDE5DA] shadow-xl p-6 md:p-8 space-y-6", children: [_jsxs("div", { className: "text-center", children: [_jsx("div", { className: "w-14 h-14 rounded-2xl bg-espresso text-honey flex items-center justify-center mx-auto shadow-md mb-3", children: _jsx(Coffee, { className: "w-7 h-7" }) }), _jsx("h1", { className: "text-2xl font-black text-espresso tracking-tight", children: "Caffe&Food" }), _jsx("p", { className: "text-xs text-espresso/60 mt-1 uppercase tracking-wider font-semibold", children: "H\u1EC7 th\u1ED1ng Qu\u1EA3n l\u00FD V\u1EADn h\u00E0nh" })] }), _jsxs("form", { onSubmit: handleLogin, className: "space-y-4", children: [_jsx(Input, { label: "T\u00E0i kho\u1EA3n \u0111\u0103ng nh\u1EADp", placeholder: "Nh\u1EADp username", value: username, onChange: (e) => setUsername(e.target.value), leftIcon: _jsx(UserIcon, { className: "w-4 h-4" }), required: true }), _jsx(Input, { label: "M\u1EADt kh\u1EA9u", type: "password", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", value: password, onChange: (e) => setPassword(e.target.value), leftIcon: _jsx(Lock, { className: "w-4 h-4" }), required: true }), _jsx(Button, { type: "submit", className: "w-full", size: "lg", isLoading: isLoading, children: "\u0110\u0103ng nh\u1EADp h\u1EC7 th\u1ED1ng" })] })] }) }) }));
}
