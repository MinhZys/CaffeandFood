import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Coffee, Lock, Mail, Phone, User as UserIcon, BadgeCheck } from 'lucide-react';
import { toast } from '@/stores/useToastStore';
import { motion } from 'motion/react';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuthStore();
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp.');
      return;
    }

    setIsLoading(true);
    try {
      const user = await register({
        username: username.trim(),
        password,
        fullName: fullName.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      toast.success(`Đăng ký thành công! Chào mừng ${user.fullName}`);
      navigate('/menu');
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.errors?.[0]?.message ||
        'Không thể đăng ký tài khoản. Vui lòng kiểm tra lại thông tin.';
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
        <div className="bg-white rounded-3xl border border-[#EDE5DA] shadow-xl p-6 md:p-8 space-y-5">
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-espresso text-honey flex items-center justify-center mx-auto shadow-md mb-3">
              <Coffee className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-espresso tracking-tight">Đăng ký khách hàng</h1>
            <p className="text-xs text-espresso/60 mt-1">
              Tạo tài khoản để gọi món nhanh chóng và theo dõi đơn hàng trực tiếp
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-3.5">
            <Input
              label="Họ và tên"
              placeholder="Nguyễn Văn A"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              leftIcon={<BadgeCheck className="w-4 h-4" />}
              required
            />
            <Input
              label="Tên đăng nhập"
              placeholder="ví dụ: khachhang01"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              leftIcon={<UserIcon className="w-4 h-4" />}
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Số điện thoại"
                placeholder="0901234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                leftIcon={<Phone className="w-4 h-4" />}
              />
              <Input
                label="Email (tùy chọn)"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="w-4 h-4" />}
              />
            </div>
            <Input
              label="Mật khẩu"
              type="password"
              placeholder="Ít nhất 6 ký tự"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              required
            />
            <Input
              label="Xác nhận mật khẩu"
              type="password"
              placeholder="Nhập lại mật khẩu"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              required
            />

            <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
              Tạo tài khoản & Bắt đầu gọi món
            </Button>
          </form>

          <div className="text-center text-xs text-espresso/60 pt-2 border-t border-[#F2ECE3] space-y-2">
            <p>
              Đã có tài khoản?{' '}
              <Link to="/login" className="font-bold text-terracotta hover:underline">
                Đăng nhập
              </Link>
            </p>
            <p>
              <Link to="/menu" className="font-semibold text-espresso/70 hover:text-espresso">
                ← Quay lại thực đơn
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
