import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Coffee, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-4 text-center">
      <div className="w-20 h-20 rounded-3xl bg-espresso text-honey flex items-center justify-center mx-auto shadow-xl mb-6">
        <Coffee className="w-10 h-10" />
      </div>
      <h1 className="text-6xl font-black text-espresso tracking-tight">404</h1>
      <h2 className="text-xl font-bold text-espresso mt-2">Trang không tồn tại</h2>
      <p className="text-sm text-espresso/60 max-w-sm mt-1 mb-6">
        Có vẻ như đường dẫn này đã bị đổi hoặc không còn tồn tại trong thực đơn của quán.
      </p>
      <Link to="/menu">
        <Button leftIcon={<ArrowLeft className="w-4 h-4" />}>
          Quay lại thực đơn
        </Button>
      </Link>
    </div>
  );
}
