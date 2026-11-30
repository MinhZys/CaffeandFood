import ApiDataUnavailable from '@/shared/components/ApiDataUnavailable';

export default function CashierPage() {
  return (
    <ApiDataUnavailable
      title="Thu ngân & Quyết toán hóa đơn"
      description="Order và payment service hiện chưa cung cấp API hóa đơn và thanh toán."
    />
  );
}
