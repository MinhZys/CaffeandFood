import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const user = await login(username, password);
      toast.success(`Đăng nhập thành công! Xin chào ${user.fullName}`);

      navigate(getRoleLandingPage(user.role));
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Không thể đăng nhập. Kiểm tra tài khoản và mật khẩu.';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-3xl border border-[#EDE5DA] shadow-xl p-6 md:p-8 space-y-6">
          {/* Brand Logo */}
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-espresso text-honey flex items-center justify-center mx-auto shadow-md mb-3">
              <Coffee className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-espresso tracking-tight">Caffe&Food</h1>
            <p className="text-xs text-espresso/60 mt-1 uppercase tracking-wider font-semibold">
              Hệ thống Quản lý Vận hành
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Tài khoản đăng nhập"
              placeholder="Nhập username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              leftIcon={<UserIcon className="w-4 h-4" />}
              required
            />
            <Input
              label="Mật khẩu"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              required
            />

            <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
              Đăng nhập hệ thống
            </Button>
          </form>

          <div className="text-center text-xs text-espresso/60 pt-2 border-t border-[#F2ECE3] space-y-2">
            <p>
              Khách hàng mới?{' '}
              <Link to="/register" className="font-bold text-terracotta hover:underline">
                Đăng ký tài khoản ngay
              </Link>
            </p>
            <p>
              <Link to="/menu" className="font-semibold text-espresso/70 hover:text-espresso">
                ← Xem thực đơn & gọi món
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
