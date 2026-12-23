// File: UsersPage.tsx
// Chức năng: Quản lý tài khoản thật từ Backend, gồm tìm kiếm, phân trang, khóa/mở khóa và phân vai trò.
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import apiClient from '@/api/client';
import { SearchInput } from '@/components/ui/SearchInput';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { User, UserRole } from '@/types';
import { toast } from '@/stores/useToastStore';
import { Plus, Shield, Edit2 } from 'lucide-react';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('STAFF');
  const [password, setPassword] = useState('');

  // Tải dữ liệu tài khoản trực tiếp từ auth-service và áp dụng tìm kiếm phân trang.
  useEffect(() => {
    let cancelled = false;
    const loadUsers = async () => {
      setLoading(true);
      try {
        const { data } = await apiClient.get<{
          content: User[];
          totalPages: number;
        }>(`/auth/users?keyword=${encodeURIComponent(search)}&page=${page}&size=10&sort=id`);
        if (!cancelled) {
          setUsers(data.content);
          setTotalPages(data.totalPages);
        }
      } catch (error: any) {
        toast.error(error?.response?.data?.message || 'Không thể tải danh sách tài khoản');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    const timer = window.setTimeout(loadUsers, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [search, page]);

  const roleColors: Record<UserRole, 'terracotta' | 'sage' | 'honey' | 'default' | 'neutral'> = {
    ADMIN: 'terracotta',
    MANAGER: 'honey',
    KITCHEN: 'default',
    CASHIER: 'sage',
    STAFF: 'neutral',
    CUSTOMER: 'neutral',
  };

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFullName('');
    setUsername('');
    setEmail('');
    setRole('STAFF');
    setPassword('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { username, fullName, email, phone: '', role, password: password || undefined };
      if (editingUser) {
        await apiClient.put(`/auth/users/${editingUser.id}`, payload);
        toast.success('Đã cập nhật thông tin nhân sự thành công!');
      } else {
        await apiClient.post('/auth/users', payload);
        toast.success('Đã thêm nhân sự mới vào hệ thống!');
      }
      setIsModalOpen(false);
      setPage(0);
      setSearch('');
      // Gọi lại danh sách sau khi thêm hoặc sửa.
      const { data } = await apiClient.get<{
        content: User[];
        totalPages: number;
      }>(`/auth/users?page=0&size=10&sort=id`);
      setUsers(data.content);
      setTotalPages(data.totalPages);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Không thể lưu tài khoản');
    }
  };

  const toggleUserActive = async (userId: number) => {
    const u = users.find((item) => item.id === userId);
    if (!u) return;
    try {
      const { data: updated } = await apiClient.patch<User>(`/auth/users/${userId}/active?active=${!u.active}`);
      setUsers((prev) => prev.map((item) => item.id === userId ? updated : item));
      toast.success(`Đã ${u.active ? 'khóa' : 'mở khóa'} tài khoản ${u.username}!`);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Không thể thay đổi trạng thái tài khoản');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="Người dùng & Phân quyền nhân viên"
        description="Quản lý tài khoản đăng nhập của thu ngân, pha chế, phục vụ bàn và quản trị viên"
        actions={
          <Button onClick={handleOpenAdd} leftIcon={<Plus className="w-4 h-4" />}>
            Thêm nhân sự
          </Button>
        }
      />

      <div className="w-full max-w-sm">
        <SearchInput
          placeholder="Tìm theo tên đăng nhập hoặc họ tên..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
          onClear={() => setSearch('')}
        />
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : users.length === 0 ? (
            <EmptyState title="Không có tài khoản" description="Chưa có dữ liệu phù hợp với tìm kiếm." />
          ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm text-espresso">
              <thead className="bg-[#FAF6F0] text-espresso/70 font-bold border-b border-[#EDE5DA] uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-4 pl-6">Nhân viên</th>
                  <th className="p-4">Tên đăng nhập</th>
                  <th className="p-4">Vai trò / Quyền hạn</th>
                  <th className="p-4">Trạng thái</th>
                  <th className="p-4 pr-6 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE3]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAF6F0] transition-colors">
                    <td className="p-4 pl-6 flex items-center gap-3">
                      <div
                        aria-hidden="true"
                        className="w-9 h-9 rounded-full bg-cream border border-[#DDD5CA] shrink-0 flex items-center justify-center font-bold text-espresso"
                      >
                        {u.fullName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-espresso">{u.fullName}</div>
                        <div className="text-xs text-espresso/50">{u.email}</div>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-semibold text-espresso">{u.username}</td>
                    <td className="p-4">
                      <Badge variant={roleColors[u.role]}>
                        <Shield className="w-3 h-3 mr-1" />
                        {u.role}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => toggleUserActive(u.id)}
                        className={`text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                          u.active
                            ? 'bg-sage-light text-sage hover:bg-sage/20'
                            : 'bg-red-50 text-red-600 hover:bg-red-100'
                        }`}
                      >
                        {u.active ? 'Đang hoạt động' : 'Tạm khóa'}
                      </button>
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingUser(u);
                          setFullName(u.fullName);
                          setUsername(u.username);
                          setEmail(u.email);
                          setRole(u.role);
                          setIsModalOpen(true);
                        }}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </CardContent>
        <Pagination
          currentPage={page + 1}
          totalPages={totalPages}
          onPageChange={(nextPage) => setPage(nextPage - 1)}
          className="px-4"
        />
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? 'Sửa thông tin nhân viên' : 'Thêm nhân sự mới'}
        maxWidth="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Họ và tên nhân viên"
            placeholder="Ví dụ: Nguyễn Văn A"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Tên đăng nhập"
              placeholder="username"
              value={username}
              disabled={!!editingUser}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <Select
              label="Vai trò"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              options={[
                { value: 'STAFF', label: 'STAFF — Phục vụ' },
                { value: 'KITCHEN', label: 'KITCHEN — Bếp/Pha chế' },
                { value: 'CASHIER', label: 'CASHIER — Thu ngân' },
                { value: 'MANAGER', label: 'MANAGER — Quản lý' },
                { value: 'ADMIN', label: 'ADMIN — Quản trị viên' },
              ]}
            />
          </div>

          <Input
            label="Email liên hệ"
            type="email"
            placeholder="staff@caffefood.vn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {!editingUser && (
            <Input
              label="Mật khẩu"
              type="password"
              placeholder="Tối thiểu 8 ký tự"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          )}

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit">Lưu thông tin</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
