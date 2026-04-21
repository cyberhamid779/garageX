import { useState, useEffect, FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { jobOrderService } from '../../services/jobOrder';
import { partService } from '../../services/part';
import type { JobOrderResponse } from '../../types/jobOrder';
import { JOB_ORDER_STATUS_LABELS, JOB_ORDER_STATUS_OPTIONS } from '../../types/jobOrder';
import type { PartResponse } from '../../types/part';
import { AxiosError } from 'axios';
import type { BaseResponse } from '../../types/common';

export function JobOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<JobOrderResponse | null>(null);
  const [parts, setParts] = useState<PartResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Status change
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);

  // Add task
  const [taskForm, setTaskForm] = useState({ title: '', description: '', laborCost: 0 });
  const [taskMsg, setTaskMsg] = useState('');
  const [taskLoading, setTaskLoading] = useState(false);

  // Add part usage
  const [partForm, setPartForm] = useState({ partId: 0, quantity: 1, unitPrice: 0 });
  const [partMsg, setPartMsg] = useState('');
  const [partLoading, setPartLoading] = useState(false);

  const fetchData = async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const [oRes, pRes] = await Promise.all([jobOrderService.getById(Number(id)), partService.getAll()]);
      if (oRes.data.success) setOrder(oRes.data.data);
      else setError(oRes.data.message);
      if (pRes.data.success) setParts(pRes.data.data);
    } catch { setError('Məlumat yüklənmədi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleStatusChange = async (e: FormEvent) => {
    e.preventDefault();
    if (!id || !newStatus) return;
    setStatusLoading(true);
    setStatusMsg('');
    try {
      const res = await jobOrderService.changeStatus(Number(id), { newStatus: Number(newStatus), note: statusNote || undefined });
      if (res.data.success) { setStatusMsg('Status yeniləndi'); setStatusNote(''); fetchData(); }
      else setStatusMsg(res.data.message);
    } catch (err) { setStatusMsg((err as AxiosError<BaseResponse>).response?.data?.message || 'Xəta'); }
    finally { setStatusLoading(false); }
  };

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setTaskLoading(true);
    setTaskMsg('');
    try {
      const res = await jobOrderService.addTask(Number(id), { title: taskForm.title, description: taskForm.description || undefined, laborCost: taskForm.laborCost });
      if (res.data.success) { setTaskMsg('Tapşırıq əlavə edildi'); setTaskForm({ title: '', description: '', laborCost: 0 }); fetchData(); }
      else setTaskMsg(res.data.message);
    } catch (err) { setTaskMsg((err as AxiosError<BaseResponse>).response?.data?.message || 'Xəta'); }
    finally { setTaskLoading(false); }
  };

  const handleAddPartUsage = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setPartLoading(true);
    setPartMsg('');
    try {
      const res = await jobOrderService.addPartUsage(Number(id), { partId: partForm.partId, quantity: partForm.quantity, unitPrice: partForm.unitPrice });
      if (res.data.success) { setPartMsg('Ehtiyat hissəsi əlavə edildi'); setPartForm({ partId: 0, quantity: 1, unitPrice: 0 }); fetchData(); }
      else setPartMsg(res.data.message);
    } catch (err) { setPartMsg((err as AxiosError<BaseResponse>).response?.data?.message || 'Xəta'); }
    finally { setPartLoading(false); }
  };

  const handlePartSelect = (partId: number) => {
    const p = parts.find(x => x.id === partId);
    setPartForm({ ...partForm, partId, unitPrice: p?.unitPrice || 0 });
  };

  if (loading) return <PageTransition><div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-2 border-white/20 border-t-white rounded-full" /></div></PageTransition>;
  if (error || !order) return <PageTransition><div className="flex flex-col items-center justify-center h-64 gap-4"><AlertCircle size={40} className="text-gray-600" /><p className="text-gray-500">{error || 'Tapılmadı'}</p><Button onClick={fetchData} variant="ghost"><RefreshCw size={16} className="mr-2" />Yenidən yüklə</Button></div></PageTransition>;

  const statusOptions = JOB_ORDER_STATUS_OPTIONS.map(o => ({ value: o.value, label: o.label }));
  const partOptions = parts.map(p => ({ value: p.id, label: `${p.name} (${p.partNumber})` }));

  return (
    <PageTransition>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">İş Sifarişi #{order.id}</h1>

        {/* General Info */}
        <Card>
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Ümumi Məlumat</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div><p className="text-xs text-gray-600">Status</p><p className="text-sm text-white font-medium">{JOB_ORDER_STATUS_LABELS[order.status]}</p></div>
            <div><p className="text-xs text-gray-600">Şikayət</p><p className="text-sm text-gray-300">{order.complaint}</p></div>
            <div><p className="text-xs text-gray-600">Qeydlər</p><p className="text-sm text-gray-300">{order.notes || '—'}</p></div>
            <div><p className="text-xs text-gray-600">Açılma tarixi</p><p className="text-sm text-gray-300">{new Date(order.openedAt).toLocaleDateString('az-AZ')}</p></div>
            <div><p className="text-xs text-gray-600">Bağlanma tarixi</p><p className="text-sm text-gray-300">{order.closedAt ? new Date(order.closedAt).toLocaleDateString('az-AZ') : '—'}</p></div>
          </div>
        </Card>

        {/* Change Status */}
        <Card>
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Status Dəyişdir</h2>
          {statusMsg && <div className="bg-white/5 border border-[#2a2a2a] rounded-xl px-4 py-2 mb-4"><p className="text-sm text-gray-300">{statusMsg}</p></div>}
          <form onSubmit={handleStatusChange} className="flex flex-wrap gap-4 items-end">
            <Select label="Yeni status" options={statusOptions} placeholder="Seçin" value={newStatus} onChange={(e) => setNewStatus(e.target.value)} />
            <Input label="Qeyd (isteğe bağlı)" value={statusNote} onChange={(e) => setStatusNote(e.target.value)} />
            <Button type="submit" loading={statusLoading}>Dəyişdir</Button>
          </form>
        </Card>

        {/* Add Task */}
        <Card>
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Tapşırıq Əlavə Et</h2>
          {taskMsg && <div className="bg-white/5 border border-[#2a2a2a] rounded-xl px-4 py-2 mb-4"><p className="text-sm text-gray-300">{taskMsg}</p></div>}
          <form onSubmit={handleAddTask} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Başlıq" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required />
            <Textarea label="Açıqlama (isteğe bağlı)" value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
            <div className="flex flex-col gap-4">
              <Input label="İşçilik qiyməti" type="number" step="0.01" value={taskForm.laborCost} onChange={(e) => setTaskForm({ ...taskForm, laborCost: Number(e.target.value) })} required />
              <Button type="submit" variant="success" loading={taskLoading}>Əlavə et</Button>
            </div>
          </form>
        </Card>

        {/* Add Part Usage */}
        <Card>
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Ehtiyat Hissəsi Əlavə Et</h2>
          {partMsg && <div className="bg-white/5 border border-[#2a2a2a] rounded-xl px-4 py-2 mb-4"><p className="text-sm text-gray-300">{partMsg}</p></div>}
          <form onSubmit={handleAddPartUsage} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <Select label="Ehtiyat hissəsi" options={partOptions} placeholder="Seçin" value={partForm.partId || ''} onChange={(e) => handlePartSelect(Number(e.target.value))} />
            <Input label="Miqdar" type="number" min={1} value={partForm.quantity} onChange={(e) => setPartForm({ ...partForm, quantity: Number(e.target.value) })} required />
            <Input label="Vahid qiymət" type="number" step="0.01" value={partForm.unitPrice} onChange={(e) => setPartForm({ ...partForm, unitPrice: Number(e.target.value) })} required />
            <Button type="submit" variant="success" loading={partLoading}>Əlavə et</Button>
          </form>
        </Card>

        {/* Tasks */}
        <Card>
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Tapşırıqlar</h2>
          {order.tasks.length === 0 ? <p className="text-gray-600 text-sm">Tapşırıq yoxdur</p> : (
            <div className="overflow-x-auto rounded-xl border border-[#2a2a2a]">
              <table className="w-full">
                <thead><tr className="bg-[#111] border-b border-[#2a2a2a]">
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Başlıq</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Açıqlama</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Qiymət</th>
                </tr></thead>
                <tbody>
                  {order.tasks.map(t => (
                    <tr key={t.id} className="border-b border-[#2a2a2a] last:border-b-0">
                      <td className="px-4 py-3 text-sm text-gray-300">{t.title}</td>
                      <td className="px-4 py-3 text-sm text-gray-400">{t.description || '—'}</td>
                      <td className="px-4 py-3 text-sm text-white font-medium">{t.laborCost.toFixed(2)} ₼</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Part Usages */}
        <Card>
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Ehtiyat Hissələri</h2>
          {order.partUsages.length === 0 ? <p className="text-gray-600 text-sm">Ehtiyat hissəsi yoxdur</p> : (
            <div className="overflow-x-auto rounded-xl border border-[#2a2a2a]">
              <table className="w-full">
                <thead><tr className="bg-[#111] border-b border-[#2a2a2a]">
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Hissə</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Nömrə</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Miqdar</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Vahid qiymət</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Cəmi</th>
                </tr></thead>
                <tbody>
                  {order.partUsages.map(p => (
                    <tr key={p.id} className="border-b border-[#2a2a2a] last:border-b-0">
                      <td className="px-4 py-3 text-sm text-gray-300">{p.partName}</td>
                      <td className="px-4 py-3 text-sm text-gray-400">{p.partNumber}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{p.quantity}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{p.unitPrice.toFixed(2)} ₼</td>
                      <td className="px-4 py-3 text-sm text-white font-medium">{(p.quantity * p.unitPrice).toFixed(2)} ₼</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Invoice Summary */}
        <Card>
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Faktura</h2>
          {order.invoice ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div><p className="text-xs text-gray-600">Ümumi məbləğ</p><p className="text-sm text-white font-medium">{order.invoice.totalAmount.toFixed(2)} ₼</p></div>
              <div><p className="text-xs text-gray-600">Ödənilmiş</p><p className="text-sm text-emerald-400 font-medium">{order.invoice.paidAmount.toFixed(2)} ₼</p></div>
              <div><p className="text-xs text-gray-600">Qalıq</p><p className="text-sm text-amber-400 font-medium">{order.invoice.remainingAmount.toFixed(2)} ₼</p></div>
              <div><p className="text-xs text-gray-600">Status</p><p className="text-sm text-gray-300">{order.invoice.status}</p></div>
              <div><p className="text-xs text-gray-600">Tarix</p><p className="text-sm text-gray-300">{new Date(order.invoice.issuedAt).toLocaleDateString('az-AZ')}</p></div>
            </div>
          ) : (
            <p className="text-gray-600 text-sm">Faktura hələ yaradılmayıb</p>
          )}
        </Card>
      </div>
    </PageTransition>
  );
}
