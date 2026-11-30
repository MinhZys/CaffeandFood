import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';

interface ApiDataUnavailableProps {
  title: string;
  description: string;
}

export default function ApiDataUnavailable({ title, description }: ApiDataUnavailableProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <EmptyState
        title="Chưa có dữ liệu từ máy chủ"
        description="Trang này không dùng dữ liệu mẫu. Cần triển khai API tương ứng để đọc và ghi dữ liệu trong cơ sở dữ liệu."
      />
    </div>
  );
}
