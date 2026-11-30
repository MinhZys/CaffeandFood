import ApiDataUnavailable from '@/shared/components/ApiDataUnavailable';

export default function InventoryPage() {
  return (
    <ApiDataUnavailable
      title="Quản lý Kho nguyên liệu"
      description="Inventory service hiện chưa cung cấp API nguyên liệu và tồn kho."
    />
  );
}
