import { useState, useEffect } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ChefHat, ArrowLeft, Clock } from 'lucide-react';
import { formatTime } from '@/utils/formatters';
import { useAuthStore } from '@/stores/useAuthStore';
import { Link as RouterLink } from 'react-router-dom';

export function KitchenLayout() {
  const user = useAuthStore((state) => state.user);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#2A1D17] text-white flex flex-col select-none">
      {/* Kitchen Top Header */}
      <header className="h-16 bg-[#1F140E] border-b border-white/10 px-4 md:px-6 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <RouterLink
            to={user ? (user.role === 'KITCHEN' ? '/kitchen' : '/admin/dashboard') : '/login'}
            className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-xl transition-colors flex items-center gap-2 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Quản trị</span>
          </RouterLink>
          <div className="h-6 w-px bg-white/20" />
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-terracotta flex items-center justify-center text-white shadow-md">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-base md:text-lg tracking-tight">KITCHEN DISPLAY SYSTEM</h1>
              <p className="text-[10px] text-white/50 uppercase tracking-widest font-semibold">
                Màn hình điều phối chế biến
              </p>
            </div>
          </div>
        </div>

        {/* Live Clock */}
        <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-xl">
          <Clock className="w-4 h-4 text-honey animate-pulse" />
          <span className="font-mono text-sm md:text-base font-bold text-honey tracking-wider">
            {formatTime(currentTime)}
          </span>
        </div>
      </header>

      {/* Main Kitchen Board */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
