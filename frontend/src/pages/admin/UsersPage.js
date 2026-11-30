import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
import { toast } from '@/stores/useToastStore';
import { Plus, Shield, Edit2 } from 'lucide-react';
export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('STAFF');
    const [password, setPassword] = useState('');
    // Tải dữ liệu tài khoản trực tiếp từ auth-service và áp dụng tìm kiếm phân trang.
    useEffect(() => {
        let cancelled = false;
        const loadUsers = async () => {
            setLoading(true);
            try {
                const { data } = await apiClient.get(`/auth/users?keyword=${encodeURIComponent(search)}&page=${page}&size=10&sort=id`);
                if (!cancelled) {
                    setUsers(data.content);
                    setTotalPages(data.totalPages);
                }
            }
            catch (error) {
                toast.error(error?.response?.data?.message || 'Không thể tải danh sách tài khoản');
            }
            finally {
                if (!cancelled)
                    setLoading(false);
            }
        };
        const timer = window.setTimeout(loadUsers, 250);
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [search, page]);
    const roleColors = {
        ADMIN: 'terracotta',
        MANAGER: 'honey',
        KITCHEN: 'default',
        CASHIER: 'sage',
        STAFF: 'neutral',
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
    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const payload = { username, fullName, email, phone: '', role, password: password || undefined };
            if (editingUser) {
                await apiClient.put(`/auth/users/${editingUser.id}`, payload);
                toast.success('Đã cập nhật thông tin nhân sự thành công!');
            }
            else {
                await apiClient.post('/auth/users', payload);
                toast.success('Đã thêm nhân sự mới vào hệ thống!');
            }
            setIsModalOpen(false);
            setPage(0);
            setSearch('');
            // Gọi lại danh sách sau khi thêm hoặc sửa.
            const { data } = await apiClient.get(`/auth/users?page=0&size=10&sort=id`);
            setUsers(data.content);
            setTotalPages(data.totalPages);
        }
        catch (error) {
            toast.error(error?.response?.data?.message || 'Không thể lưu tài khoản');
        }
    };
    const toggleUserActive = async (userId) => {
        const u = users.find((item) => item.id === userId);
        if (!u)
            return;
        try {
            const { data: updated } = await apiClient.patch(`/auth/users/${userId}/active?active=${!u.active}`);
            setUsers((prev) => prev.map((item) => item.id === userId ? updated : item));
            toast.success(`Đã ${u.active ? 'khóa' : 'mở khóa'} tài khoản ${u.username}!`);
        }
        catch (error) {
            toast.error(error?.response?.data?.message || 'Không thể thay đổi trạng thái tài khoản');
        }
    };
    return (_jsxs("div", { className: "space-y-6 max-w-5xl", children: [_jsx(PageHeader, { title: "Ng\u01B0\u1EDDi d\u00F9ng & Ph\u00E2n quy\u1EC1n nh\u00E2n vi\u00EAn", description: "Qu\u1EA3n l\u00FD t\u00E0i kho\u1EA3n \u0111\u0103ng nh\u1EADp c\u1EE7a thu ng\u00E2n, pha ch\u1EBF, ph\u1EE5c v\u1EE5 b\u00E0n v\u00E0 qu\u1EA3n tr\u1ECB vi\u00EAn", actions: _jsx(Button, { onClick: handleOpenAdd, leftIcon: _jsx(Plus, { className: "w-4 h-4" }), children: "Th\u00EAm nh\u00E2n s\u1EF1" }) }), _jsx("div", { className: "w-full max-w-sm", children: _jsx(SearchInput, { placeholder: "T\u00ECm theo t\u00EAn \u0111\u0103ng nh\u1EADp ho\u1EB7c h\u1ECD t\u00EAn...", value: search, onChange: (event) => {
                        setSearch(event.target.value);
                        setPage(0);
                    }, onClear: () => setSearch('') }) }), _jsxs(Card, { children: [_jsx(CardContent, { className: "p-0", children: loading ? (_jsxs("div", { className: "p-6 space-y-3", children: [_jsx(Skeleton, { className: "h-10 w-full" }), _jsx(Skeleton, { className: "h-10 w-full" }), _jsx(Skeleton, { className: "h-10 w-full" })] })) : users.length === 0 ? (_jsx(EmptyState, { title: "Kh\u00F4ng c\u00F3 t\u00E0i kho\u1EA3n", description: "Ch\u01B0a c\u00F3 d\u1EEF li\u1EC7u ph\u00F9 h\u1EE3p v\u1EDBi t\u00ECm ki\u1EBFm." })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left text-xs md:text-sm text-espresso", children: [_jsx("thead", { className: "bg-[#FAF6F0] text-espresso/70 font-bold border-b border-[#EDE5DA] uppercase text-[10px] tracking-wider", children: _jsxs("tr", { children: [_jsx("th", { className: "p-4 pl-6", children: "Nh\u00E2n vi\u00EAn" }), _jsx("th", { className: "p-4", children: "T\u00EAn \u0111\u0103ng nh\u1EADp" }), _jsx("th", { className: "p-4", children: "Vai tr\u00F2 / Quy\u1EC1n h\u1EA1n" }), _jsx("th", { className: "p-4", children: "Tr\u1EA1ng th\u00E1i" }), _jsx("th", { className: "p-4 pr-6 text-right", children: "Thao t\u00E1c" })] }) }), _jsx("tbody", { className: "divide-y divide-[#F2ECE3]", children: users.map((u) => (_jsxs("tr", { className: "hover:bg-[#FAF6F0] transition-colors", children: [_jsxs("td", { className: "p-4 pl-6 flex items-center gap-3", children: [_jsx("div", { "aria-hidden": "true", className: "w-9 h-9 rounded-full bg-cream border border-[#DDD5CA] shrink-0 flex items-center justify-center font-bold text-espresso", children: u.fullName.charAt(0) }), _jsxs("div", { children: [_jsx("div", { className: "font-bold text-espresso", children: u.fullName }), _jsx("div", { className: "text-xs text-espresso/50", children: u.email })] })] }), _jsx("td", { className: "p-4 font-mono font-semibold text-espresso", children: u.username }), _jsx("td", { className: "p-4", children: _jsxs(Badge, { variant: roleColors[u.role], children: [_jsx(Shield, { className: "w-3 h-3 mr-1" }), u.role] }) }), _jsx("td", { className: "p-4", children: _jsx("button", { type: "button", onClick: () => toggleUserActive(u.id), className: `text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer transition-colors ${u.active
                                                            ? 'bg-sage-light text-sage hover:bg-sage/20'
                                                            : 'bg-red-50 text-red-600 hover:bg-red-100'}`, children: u.active ? 'Đang hoạt động' : 'Tạm khóa' }) }), _jsx("td", { className: "p-4 pr-6 text-right", children: _jsx(Button, { size: "sm", variant: "outline", onClick: () => {
                                                            setEditingUser(u);
                                                            setFullName(u.fullName);
                                                            setUsername(u.username);
                                                            setEmail(u.email);
                                                            setRole(u.role);
                                                            setIsModalOpen(true);
                                                        }, children: _jsx(Edit2, { className: "w-3.5 h-3.5" }) }) })] }, u.id))) })] }) })) }), _jsx(Pagination, { currentPage: page + 1, totalPages: totalPages, onPageChange: (nextPage) => setPage(nextPage - 1), className: "px-4" })] }), _jsx(Modal, { isOpen: isModalOpen, onClose: () => setIsModalOpen(false), title: editingUser ? 'Sửa thông tin nhân viên' : 'Thêm nhân sự mới', maxWidth: "md", children: _jsxs("form", { onSubmit: handleSave, className: "space-y-4", children: [_jsx(Input, { label: "H\u1ECD v\u00E0 t\u00EAn nh\u00E2n vi\u00EAn", placeholder: "V\u00ED d\u1EE5: Nguy\u1EC5n V\u0103n A", value: fullName, onChange: (e) => setFullName(e.target.value), required: true }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsx(Input, { label: "T\u00EAn \u0111\u0103ng nh\u1EADp", placeholder: "username", value: username, disabled: !!editingUser, onChange: (e) => setUsername(e.target.value), required: true }), _jsx(Select, { label: "Vai tr\u00F2", value: role, onChange: (e) => setRole(e.target.value), options: [
                                        { value: 'STAFF', label: 'STAFF — Phục vụ' },
                                        { value: 'KITCHEN', label: 'KITCHEN — Bếp/Pha chế' },
                                        { value: 'CASHIER', label: 'CASHIER — Thu ngân' },
                                        { value: 'MANAGER', label: 'MANAGER — Quản lý' },
                                        { value: 'ADMIN', label: 'ADMIN — Quản trị viên' },
                                    ] })] }), _jsx(Input, { label: "Email li\u00EAn h\u1EC7", type: "email", placeholder: "staff@caffefood.vn", value: email, onChange: (e) => setEmail(e.target.value), required: true }), !editingUser && (_jsx(Input, { label: "M\u1EADt kh\u1EA9u", type: "password", placeholder: "T\u1ED1i thi\u1EC3u 8 k\u00FD t\u1EF1", value: password, onChange: (event) => setPassword(event.target.value), required: true })), _jsxs("div", { className: "pt-2 flex justify-end gap-2", children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => setIsModalOpen(false), children: "H\u1EE7y" }), _jsx(Button, { type: "submit", children: "L\u01B0u th\u00F4ng tin" })] })] }) })] }));
}
