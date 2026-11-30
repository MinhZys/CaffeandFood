import ApiDataUnavailable from '@/shared/components/ApiDataUnavailable';

export default function OrdersPage() {
  return (
    <ApiDataUnavailable
      title="Quản lý Đơn hàng"
      description="Order service hiện chưa cung cấp API danh sách và cập nhật đơn hàng."
    />
  );
}
