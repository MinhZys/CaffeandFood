import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import {
  createTable,
  deleteTable,
  deleteTableQr,
  listTables,
  regenerateTableQr,
  TableResponse,
  updateTable,
  updateTableQr,
  updateTableStatus,
} from '@/api/orders';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { toast } from '@/stores/useToastStore';
import { formatCurrency } from '@/utils/formatters';
import {
  Copy,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  Printer,
  QrCode,
  RefreshCw,
  Trash2,
  Users,
} from 'lucide-react';

const STATUS_META: Record<string, { label: string; style: string }> = {
  AVAILABLE: { label: 'Trống', style: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
  OCCUPIED: { label: 'Đang có khách', style: 'bg-orange-50 border-orange-200 text-orange-700' },
  RESERVED: { label: 'Đã đặt trước', style: 'bg-amber-50 border-amber-200 text-amber-700' },
  OUT_OF_SERVICE: { label: 'Tạm ngưng', style: 'bg-gray-100 border-gray-200 text-gray-600' },
};

export default function TablesPage() {
  const [tables, setTables] = useState<TableResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Add / Edit Table Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<TableResponse | null>(null);
  const [tableNumber, setTableNumber] = useState('');
  const [tableName, setTableName] = useState('');
  const [floor, setFloor] = useState(1);
  const [capacity, setCapacity] = useState(4);
  const [isSaving, setIsSaving] = useState(false);

  // QR Modal
  const [qrTable, setQrTable] = useState<TableResponse | null>(null);
  const [customToken, setCustomToken] = useState('');
  const [isQrBusy, setIsQrBusy] = useState(false);
  const qrCanvasRef = useRef<HTMLDivElement | null>(null);

  // Print All Mode
  const [printMode, setPrintMode] = useState<'none' | 'all' | 'single'>('none');

  const loadTables = async () => {
    try {
      const data = await listTables();
      setTables(data);
      if (qrTable) {
        const refreshed = data.find((t) => t.id === qrTable.id) || null;
        setQrTable(refreshed);
        setCustomToken(refreshed?.qrToken || '');
      }
    } catch {
      toast.error('Không thể tải danh sách bàn');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
    const timer = window.setInterval(loadTables, 10000);
    return () => window.clearInterval(timer);
  }, []);

  const getQrUrl = (token: string) => `${window.location.origin}/menu/${token}`;

  const handleOpenAdd = () => {
    setEditingTable(null);
    setTableNumber('');
    setTableName('');
    setFloor(1);
    setCapacity(4);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (table: TableResponse) => {
    setEditingTable(table);
    setTableNumber(table.tableNumber);
    setTableName(table.name);
    setFloor(table.floor);
    setCapacity(table.capacity);
    setIsFormOpen(true);
  };

  const handleSaveTable = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editingTable) {
        await updateTable(editingTable.id, {
          tableNumber,
          name: tableName,
          floor,
          capacity,
        });
        toast.success(`Đã cập nhật thông tin ${tableName}`);
      } else {
        await createTable({ tableNumber, name: tableName, floor, capacity });
        toast.success(`Đã thêm ${tableName} và tự động tạo mã QR!`);
      }
      setIsFormOpen(false);
      await loadTables();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Không thể lưu thông tin bàn');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTable = async (table: TableResponse) => {
    if (!window.confirm(`Bạn có chắc muốn xóa ${table.name} (${table.tableNumber}) và vô hiệu hóa mã QR của bàn này?`)) {
      return;
    }
    try {
      await deleteTable(table.id);
      toast.success(`Đã xóa ${table.name}`);
      await loadTables();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Không thể xóa bàn');
    }
  };

  const handleSetStatus = async (tableId: number, status: 'AVAILABLE' | 'RESERVED') => {
    try {
      const updated = await updateTableStatus(tableId, status);
      setTables((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      toast.success(`Đã cập nhật trạng thái ${updated.name}`);
    } catch {
      toast.error('Không thể cập nhật trạng thái bàn');
    }
  };

  const handleOpenQrModal = (table: TableResponse) => {
    setQrTable(table);
    setCustomToken(table.qrToken || '');
  };

  const handleRegenerateQr = async () => {
    if (!qrTable) return;
    setIsQrBusy(true);
    try {
      const updated = await regenerateTableQr(qrTable.id);
      setQrTable(updated);
      setCustomToken(updated.qrToken || '');
      setTables((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      toast.success(`Đã tạo mã QR mới cho ${updated.name}!`);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Không thể tạo lại mã QR');
    } finally {
      setIsQrBusy(false);
    }
  };

  const handleSaveCustomQr = async () => {
    if (!qrTable) return;
    setIsQrBusy(true);
    try {
      const updated = await updateTableQr(qrTable.id, customToken);
      setQrTable(updated);
      setCustomToken(updated.qrToken || '');
      setTables((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      toast.success(`Đã cập nhật mã QR cho ${updated.name}!`);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Không thể cập nhật mã QR');
    } finally {
      setIsQrBusy(false);
    }
  };

  const handleDeleteQr = async () => {
    if (!qrTable) return;
    if (!window.confirm(`Xóa mã QR hiện tại của ${qrTable.name}? Khách quét mã cũ sẽ không thể gọi món.`)) {
      return;
    }
    setIsQrBusy(true);
    try {
      const updated = await deleteTableQr(qrTable.id);
      setQrTable(updated);
      setCustomToken('');
      setTables((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      toast.success(`Đã xóa mã QR của ${updated.name}`);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Không thể xóa mã QR');
    } finally {
      setIsQrBusy(false);
    }
  };

  const copyQrLink = (token: string) => {
    navigator.clipboard.writeText(getQrUrl(token));
    toast.success('Đã sao chép đường dẫn QR gọi món!');
  };

  const downloadQrPng = () => {
    if (!qrTable || !qrTable.qrToken || !qrCanvasRef.current) return;
    const canvas = qrCanvasRef.current.querySelector('canvas');
    if (!canvas) return;

    // Draw printable poster onto an offscreen canvas with table label
    const out = document.createElement('canvas');
    out.width = 480;
    out.height = 600;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, out.width, out.height);

    ctx.strokeStyle = '#3B2314';
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, out.width - 32, out.height - 32);

    ctx.fillStyle = '#3B2314';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Caffe&Food', out.width / 2, 74);

    ctx.fillStyle = '#C86D44';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText(`${qrTable.tableNumber} - ${qrTable.name}`, out.width / 2, 118);

    ctx.fillStyle = '#666666';
    ctx.font = '16px Arial, sans-serif';
    ctx.fillText(`Tầng ${qrTable.floor} • ${qrTable.capacity} chỗ ngồi`, out.width / 2, 148);

    const qrSize = 300;
    ctx.drawImage(canvas, (out.width - qrSize) / 2, 178, qrSize, qrSize);

    ctx.fillStyle = '#3B2314';
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText('QUÉT MÃ QR ĐỂ GỌI MÓN', out.width / 2, 520);

    ctx.fillStyle = '#777777';
    ctx.font = '12px monospace';
    ctx.fillText(qrTable.qrToken, out.width / 2, 550);

    const link = document.createElement('a');
    link.download = `QR-${qrTable.tableNumber}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
    toast.success(`Đã tải ảnh QR-${qrTable.tableNumber}.png!`);
  };

  const triggerPrint = (mode: 'all' | 'single') => {
    setPrintMode(mode);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => setPrintMode('none'), 500);
    }, 150);
  };

  const printableTables = printMode === 'single' && qrTable ? [qrTable] : tables.filter((t) => !!t.qrToken);

  return (
    <div className="space-y-5">
      {/* Print-only QR Sheet */}
      {printMode !== 'none' && (
        <div className="hidden print:block fixed inset-0 bg-white z-[9999] p-6">
          <div className={`grid gap-6 ${printMode === 'single' ? 'grid-cols-1 max-w-sm mx-auto' : 'grid-cols-2'}`}>
            {printableTables.map((t) => (
              <div
                key={t.id}
                className="border-4 border-[#3B2314] rounded-2xl p-6 text-center break-inside-avoid flex flex-col items-center justify-center gap-3"
              >
                <div className="text-xl font-black text-[#3B2314] tracking-tight">Caffe&Food</div>
                <div className="text-lg font-extrabold text-[#C86D44]">
                  {t.tableNumber} — {t.name}
                </div>
                <div className="text-xs text-gray-600">
                  Tầng {t.floor} • {t.capacity} chỗ ngồi
                </div>
                <div className="p-3 border border-gray-200 rounded-xl bg-white">
                  <QRCodeSVG value={getQrUrl(t.qrToken)} size={printMode === 'single' ? 240 : 180} level="H" />
                </div>
                <div className="text-sm font-black text-[#3B2314] uppercase">Quét mã QR để gọi món</div>
                <div className="text-[10px] font-mono text-gray-500">{getQrUrl(t.qrToken)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Normal Screen UI */}
      <div className="print:hidden space-y-5">
        <PageHeader
          title="Quản lý Bàn & Mã QR"
          description="Thêm, sửa, xóa bàn và tạo mã QR để in/photo dán lên từng bàn cho khách quét gọi món"
          actions={
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={loadTables} leftIcon={<RefreshCw className="w-4 h-4" />}>
                Làm mới
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => triggerPrint('all')}
                leftIcon={<Printer className="w-4 h-4" />}
              >
                In tất cả QR
              </Button>
              <Button size="sm" onClick={handleOpenAdd} leftIcon={<Plus className="w-4 h-4" />}>
                Thêm bàn & QR
              </Button>
            </div>
          }
        />

        {isLoading ? (
          <Card className="p-10 text-center text-sm text-espresso/60">Đang tải sơ đồ bàn...</Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {tables.map((t) => {
              const meta = STATUS_META[t.status] || STATUS_META.AVAILABLE;
              return (
                <Card key={t.id} className="p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-espresso text-honey">
                        {t.tableNumber}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.style}`}>
                        {meta.label}
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-espresso">{t.name}</h3>
                    <div className="flex items-center gap-3 text-xs text-espresso/60">
                      <span>Tầng {t.floor}</span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> {t.capacity} chỗ
                      </span>
                    </div>

                    {/* Mini QR Preview */}
                    <button
                      type="button"
                      onClick={() => handleOpenQrModal(t)}
                      className="w-full p-3 rounded-xl bg-cream border border-[#EDE5DA] hover:border-terracotta transition-colors flex flex-col items-center gap-1.5 cursor-pointer"
                    >
                      {t.qrToken ? (
                        <>
                          <div className="bg-white p-1.5 rounded-lg border border-[#EDE5DA]">
                            <QRCodeSVG value={getQrUrl(t.qrToken)} size={88} level="M" />
                          </div>
                          <span className="text-[10px] font-mono text-espresso/60 truncate max-w-full">
                            {t.qrToken}
                          </span>
                        </>
                      ) : (
                        <div className="py-4 text-center space-y-1">
                          <QrCode className="w-7 h-7 mx-auto text-espresso/30" />
                          <div className="text-[11px] font-bold text-terracotta">Chưa có mã QR • Bấm tạo</div>
                        </div>
                      )}
                    </button>

                    {t.currentOrderCode && (
                      <Link
                        to={`/order/${t.currentOrderCode}`}
                        target="_blank"
                        className="block p-2.5 rounded-xl bg-orange-50/70 border border-orange-200 text-xs hover:border-terracotta"
                      >
                        <div className="font-mono font-bold text-espresso">{t.currentOrderCode}</div>
                        <div className="flex items-center justify-between mt-0.5">
                          <span className="text-espresso/60">{t.currentOrderStatus}</span>
                          <span className="font-black text-terracotta">
                            {t.currentOrderTotal ? formatCurrency(t.currentOrderTotal) : ''}
                          </span>
                        </div>
                      </Link>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#F2ECE3]">
                    <div className="grid grid-cols-3 gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-[11px] px-2"
                        onClick={() => handleOpenQrModal(t)}
                        leftIcon={<QrCode className="w-3 h-3" />}
                      >
                        QR
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-[11px] px-2"
                        onClick={() => handleOpenEdit(t)}
                        leftIcon={<Pencil className="w-3 h-3" />}
                      >
                        Sửa
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-[11px] px-2 text-red-600 hover:bg-red-50"
                        onClick={() => handleDeleteTable(t)}
                        leftIcon={<Trash2 className="w-3 h-3" />}
                      >
                        Xóa
                      </Button>
                    </div>

                    <div className="flex items-center gap-1">
                      {(['AVAILABLE', 'RESERVED'] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => handleSetStatus(t.id, st)}
                          className={`flex-1 py-1 text-[10px] font-bold rounded-lg border cursor-pointer ${
                            t.status === st
                              ? 'bg-espresso text-white border-espresso'
                              : 'bg-white text-espresso/60 border-[#EDE5DA] hover:bg-cream'
                          }`}
                        >
                          {st === 'AVAILABLE' ? 'Trống' : 'Đặt trước'}
                        </button>
                      ))}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Table Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingTable ? `Chỉnh sửa ${editingTable.name}` : 'Thêm bàn mới & Tự động tạo mã QR'}
      >
        <form onSubmit={handleSaveTable} className="space-y-4">
          <Input
            label="Mã bàn"
            placeholder="Ví dụ: B09"
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            required
          />
          <Input
            label="Tên bàn"
            placeholder="Ví dụ: Bàn 09 (Sân thượng)"
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Tầng"
              type="number"
              min={1}
              value={String(floor)}
              onChange={(e) => setFloor(Number(e.target.value) || 1)}
              required
            />
            <Input
              label="Số chỗ ngồi"
              type="number"
              min={1}
              value={String(capacity)}
              onChange={(e) => setCapacity(Number(e.target.value) || 1)}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" isLoading={isSaving}>
              {editingTable ? 'Lưu thay đổi' : 'Tạo bàn & QR'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* QR Code Management & Print Modal */}
      <Modal
        isOpen={!!qrTable}
        onClose={() => setQrTable(null)}
        title={qrTable ? `Mã QR — ${qrTable.tableNumber} (${qrTable.name})` : 'Mã QR'}
      >
        {qrTable && (
          <div className="space-y-4">
            <div
              ref={qrCanvasRef}
              className="flex flex-col items-center justify-center p-5 rounded-2xl bg-cream border-2 border-espresso/20"
            >
              {qrTable.qrToken ? (
                <>
                  <div className="bg-white p-3 rounded-xl shadow-sm border border-[#EDE5DA]">
                    <QRCodeCanvas value={getQrUrl(qrTable.qrToken)} size={210} level="H" includeMargin />
                  </div>
                  <p className="text-sm font-black text-espresso mt-3">{qrTable.name}</p>
                  <p className="text-xs text-espresso/60">
                    Tầng {qrTable.floor} • Quét mã để gọi món tại bàn này
                  </p>
                  <p className="text-[11px] font-mono text-terracotta mt-1 break-all text-center">
                    {getQrUrl(qrTable.qrToken)}
                  </p>
                </>
              ) : (
                <div className="py-8 text-center space-y-2">
                  <QrCode className="w-12 h-12 mx-auto text-espresso/30" />
                  <p className="text-sm font-bold text-espresso">Bàn này chưa có mã QR hoạt động</p>
                  <p className="text-xs text-espresso/60">Bấm nút "Tạo QR mới" bên dưới để phát hành mã.</p>
                </div>
              )}
            </div>

            {qrTable.qrToken && (
              <div className="grid grid-cols-3 gap-2">
                <Button size="sm" variant="outline" onClick={() => copyQrLink(qrTable.qrToken)} leftIcon={<Copy className="w-3.5 h-3.5" />}>
                  Copy link
                </Button>
                <Button size="sm" variant="outline" onClick={downloadQrPng} leftIcon={<Download className="w-3.5 h-3.5" />}>
                  Tải PNG
                </Button>
                <Button size="sm" onClick={() => triggerPrint('single')} leftIcon={<Printer className="w-3.5 h-3.5" />}>
                  In thẻ QR
                </Button>
              </div>
            )}

            <div className="pt-3 border-t border-[#EDE5DA] space-y-2">
              <label className="block text-xs font-bold text-espresso">
                Chỉnh sửa mã QR (token đường dẫn)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customToken}
                  onChange={(e) => setCustomToken(e.target.value)}
                  placeholder="ví dụ: ban-01-cua-so"
                  className="flex-1 bg-cream border border-[#DDD5CA] rounded-xl text-xs font-mono px-3 py-2 text-espresso focus:outline-none focus:border-terracotta"
                />
                <Button size="sm" isLoading={isQrBusy} onClick={handleSaveCustomQr}>
                  Lưu mã
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                isLoading={isQrBusy}
                onClick={handleRegenerateQr}
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                {qrTable.qrToken ? 'Tạo lại QR mới' : 'Tạo QR mới'}
              </Button>
              <div className="flex items-center gap-2">
                {qrTable.qrToken && (
                  <>
                    <Link to={`/menu/${qrTable.qrToken}`} target="_blank">
                      <Button size="sm" variant="outline" leftIcon={<ExternalLink className="w-3.5 h-3.5" />}>
                        Mở thử
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:bg-red-50"
                      isLoading={isQrBusy}
                      onClick={handleDeleteQr}
                      leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                    >
                      Xóa QR
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
