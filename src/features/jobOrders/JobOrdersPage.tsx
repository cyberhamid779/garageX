import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Eye, AlertCircle, RefreshCw } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { Modal } from '../../components/ui/Modal';
import { jobOrderService } from '../../services/jobOrder';
import { vehicleService } from '../../services/vehicle';
import type { JobOrderResponse } from '../../types/jobOrder';
import { JOB_ORDER_STATUS_LABELS } from '../../types/jobOrder';
import type { VehicleResponse } from '../../types/vehicle';
import { AxiosError } from 'axios';
import type { BaseResponse } from '../../types/common';

export function JobOrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<JobOrderResponse[]>([]);
  const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ vehicleId: 0, complaint: '', notes: '' });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [oRes, vRes] = await Promise.all([jobOrderService.getAll(), vehicleService.getAll()]);
      if (oRes.data.success) setOrders(oRes.data.data);
      else setError(oRes.data.message);
      if (vRes.data.success) setVehicles(vRes.data.data);
    } catch { setError('Məlumatlar yüklənmədi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { if (msg) { const t = setTimeout(() => setMsg(''), 4000); return () => clearTimeout(t); } }, [msg]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError('');
    try {
      const res = await jobOrderService.create({ vehicleId: createForm.vehicleId, complaint: createForm.complaint, notes: createForm.notes || undefined });
      if (res.data.success) { setCreateOpen(false); setMsg('İş sifarişi yaradıldı'); fetchData(); }
      else setCreateError(res.data.message);
    } catch (err) { setCreateError((err as AxiosError<BaseResponse>).response?.data?.message || 'Xəta'); }
    finally { setCreateLoading(false); }
  };

  const vehicleOptions = vehicles.map(v => ({ value: v.id, label: `${v.make} ${v.model} — ${v.plateNumber}` }));

  const columns = [
    { key: 'id', header: 'ID' },
    { key: 'complaint', header: 'Şikayət', render: (r: JobOrderResponse) => <span className="line-clamp-1">{r.complaint}</span> },
    { key: 'status', header: 'Status', render: (r: JobOrderResponse) => {
      const label = JOB_ORDER_STATUS_LABELS[r.status] || '—';
      const colors: Record<number, string> = { 1: 'text-gray-400', 2: 'text-white', 3: 'text-emerald-400', 4: 'text-red-400' };
      return <span className={`text-sm font-medium ${colors[r.status] || 'text-gray-400'}`}>{label}</span>;
    }},
    { key: 'openedAt', header: 'Açılma tarixi', render: (r: JobOrderResponse) => new Date(r.openedAt).toLocaleDateString('az-AZ') },
    { key: 'actions', header: '', render: (r: JobOrderResponse) => (
      <Button variant="ghost" onClick={(e: React.MouseEvent) => { e.stopPropagation(); navigate(`/job-orders/${r.id}`); }} className="text-xs px-3 py-1.5"><Eye size={14} className="mr-1" />Bax</Button>
    )},
  ];

  if (loading) return <PageTransition><div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-2 border-white/20 border-t-white rounded-full" /></div></PageTransition>;
  if (error && orders.length === 0) return <PageTransition><div className="flex flex-col items-center justify-center h-64 gap-4"><AlertCircle size={40} className="text-gray-600" /><p className="text-gray-500">{error}</p><Button onClick={fetchData} variant="ghost"><RefreshCw size={16} className="mr-2" />Yenidən yüklə</Button></div></PageTransition>;

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">İş Sifarişləri</h1>
          <Button onClick={() => { setCreateForm({ vehicleId: 0, complaint: '', notes: '' }); setCreateError(''); setCreateOpen(true); }}><Plus size={16} className="mr-2" />Yeni Sifariş</Button>
        </div>

        {msg && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/5 border border-[#2a2a2a] rounded-xl px-4 py-3"><p className="text-sm text-gray-300">{msg}</p></motion.div>}

        <Table columns={columns} data={orders} keyExtractor={(r) => r.id} />

        <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Yeni İş Sifarişi">
          {createError && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4"><p className="text-sm text-red-400">{createError}</p></div>}
          <form onSubmit={handleCreate} className="space-y-4">
            <Select label="Nəqliyyat vasitəsi" options={vehicleOptions} placeholder="Nəqliyyat seçin" value={createForm.vehicleId || ''} onChange={(e) => setCreateForm({ ...createForm, vehicleId: Number(e.target.value) })} required />
            <Textarea label="Şikayət" value={createForm.complaint} onChange={(e) => setCreateForm({ ...createForm, complaint: e.target.value })} required />
            <Textarea label="Qeydlər (isteğe bağlı)" value={createForm.notes} onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })} />
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>Ləğv et</Button>
              <Button type="submit" loading={createLoading}>Yarat</Button>
            </div>
          </form>
        </Modal>
      </div>
    </PageTransition>
  );
}
