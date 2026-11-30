import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { getRoleLandingPage } from '@/config/roleAccess';

export default function UnauthorizedPage() {
  const user = useAuthStore((state) => state.user);
  const destination = user ? getRoleLandingPage(user.role) : '/login';

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-4 text-center">
      <div className="w-20 h-20 rounded-3xl bg-red-100 text-red-600 flex items-center justify-center mx-auto shadow-lg mb-6">
        <ShieldAlert className="w-10 h-10" />
      </div>
      <h1 className="text-4xl font-black text-espresso tracking-tight">403 — Không đủ quyền hạn</h1>
      <p className="text-sm text-espresso/60 max-w-sm mt-2 mb-6">
        Tài khoản hiện tại của bạn không có quyền truy cập vào phân hệ này. Vui lòng liên hệ Quản lý quán để được cấp quyền.
      </p>
      <Link to={destination}>
        <Button leftIcon={<ArrowLeft className="w-4 h-4" />}>
          Về bảng điều khiển
        </Button>
      </Link>
    </div>
  );
}
