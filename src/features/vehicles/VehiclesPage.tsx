import { useState, useEffect, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { vehicleService } from '../../services/vehicle';
import { customerService } from '../../services/customer';
import type { VehicleResponse, CreateVehicleRequest, UpdateVehicleRequest } from '../../types/vehicle';
import type { CustomerResponse } from '../../types/customer';
import { AxiosError } from 'axios';
import type { BaseResponse } from '../../types/common';

export function VehiclesPage() {
  const [vehicles, setVehicles] = useState<VehicleResponse[]>([]);
  const [customers, setCustomers] = useState<CustomerResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateVehicleRequest>({ customerId: 0, make: '', model: '', year: new Date().getFullYear(), plateNumber: '', vin: '' });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<UpdateVehicleRequest>({ make: '', model: '', year: new Date().getFullYear(), plateNumber: '' });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [vRes, cRes] = await Promise.all([vehicleService.getAll(), customerService.getAll()]);
      if (vRes.data.success) setVehicles(vRes.data.data);
      else setError(vRes.data.message);
      if (cRes.data.success) setCustomers(cRes.data.data);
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
      const res = await vehicleService.create(createForm);
      if (res.data.success) { setCreateOpen(false); setMsg('Nəqliyyat vasitəsi yaradıldı'); fetchData(); }
      else setCreateError(res.data.message);
    } catch (err) { setCreateError((err as AxiosError<BaseResponse>).response?.data?.message || 'Xəta'); }
    finally { setCreateLoading(false); }
  };

  const openEdit = (v: VehicleResponse) => {
    setEditId(v.id);
    setEditForm({ make: v.make, model: v.model, year: v.year, plateNumber: v.plateNumber });
    setEditError('');
    setEditOpen(true);
  };

  const handleEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editId) return;
    setEditLoading(true);
    setEditError('');
    try {
      const res = await vehicleService.update(editId, editForm);
      if (res.data.success) { setEditOpen(false); setMsg('Nəqliyyat vasitəsi yeniləndi'); fetchData(); }
      else setEditError(res.data.message);
    } catch (err) { setEditError((err as AxiosError<BaseResponse>).response?.data?.message || 'Xəta'); }
    finally { setEditLoading(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      const res = await vehicleService.delete(deleteId);
      if (res.data.success) { setDeleteOpen(false); setMsg('Nəqliyyat vasitəsi silindi'); fetchData(); }
      else setMsg(res.data.message);
    } catch (err) { setMsg((err as AxiosError<BaseResponse>).response?.data?.message || 'Silinmə xətası'); }
    finally { setDeleteLoading(false); }
  };

  const customerOptions = customers.map(c => ({ value: c.id, label: c.fullName }));

  const columns = [
    { key: 'id', header: 'ID' },
    { key: 'make', header: 'Marka' },
    { key: 'model', header: 'Model' },
    { key: 'year', header: 'İl' },
    { key: 'plateNumber', header: 'Qeydiyyat nişanı' },
    { key: 'vin', header: 'VIN' },
    { key: 'actions', header: '', render: (r: VehicleResponse) => (
      <div className="flex gap-2 justify-end">
        <Button variant="warning" onClick={(e: React.MouseEvent) => { e.stopPropagation(); openEdit(r); }} className="text-xs px-3 py-1.5"><Pencil size={14} /></Button>
        <Button variant="danger" onClick={(e: React.MouseEvent) => { e.stopPropagation(); setDeleteId(r.id); setDeleteOpen(true); }} className="text-xs px-3 py-1.5"><Trash2 size={14} /></Button>
      </div>
    )},
  ];

  if (loading) return <PageTransition><div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-2 border-white/20 border-t-white rounded-full" /></div></PageTransition>;
  if (error && vehicles.length === 0) return <PageTransition><div className="flex flex-col items-center justify-center h-64 gap-4"><AlertCircle size={40} className="text-gray-600" /><p className="text-gray-500">{error}</p><Button onClick={fetchData} variant="ghost"><RefreshCw size={16} className="mr-2" />Yenidən yüklə</Button></div></PageTransition>;

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Nəqliyyat Vasitələri</h1>
          <Button onClick={() => { setCreateForm({ customerId: 0, make: '', model: '', year: new Date().getFullYear(), plateNumber: '', vin: '' }); setCreateError(''); setCreateOpen(true); }}><Plus size={16} className="mr-2" />Yeni Nəqliyyat</Button>
        </div>

        {msg && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/5 border border-[#2a2a2a] rounded-xl px-4 py-3"><p className="text-sm text-gray-300">{msg}</p></motion.div>}

        <Table columns={columns} data={vehicles} keyExtractor={(r) => r.id} />

        <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Yeni Nəqliyyat Vasitəsi">
          {createError && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4"><p className="text-sm text-red-400">{createError}</p></div>}
          <form onSubmit={handleCreate} className="space-y-4">
            <Select label="Müştəri" options={customerOptions} placeholder="Müştəri seçin" value={createForm.customerId || ''} onChange={(e) => setCreateForm({ ...createForm, customerId: Number(e.target.value) })} required />
            <Input label="Marka" value={createForm.make} onChange={(e) => setCreateForm({ ...createForm, make: e.target.value })} required />
            <Input label="Model" value={createForm.model} onChange={(e) => setCreateForm({ ...createForm, model: e.target.value })} required />
            <Input label="İl" type="number" value={createForm.year} onChange={(e) => setCreateForm({ ...createForm, year: Number(e.target.value) })} required />
            <Input label="Qeydiyyat nişanı" value={createForm.plateNumber} onChange={(e) => setCreateForm({ ...createForm, plateNumber: e.target.value })} required />
            <Input label="VIN" value={createForm.vin} onChange={(e) => setCreateForm({ ...createForm, vin: e.target.value })} required />
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>Ləğv et</Button>
              <Button type="submit" loading={createLoading}>Yarat</Button>
            </div>
          </form>
        </Modal>

        <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Nəqliyyat Vasitəsini Redaktə Et">
          {editError && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4"><p className="text-sm text-red-400">{editError}</p></div>}
          <form onSubmit={handleEdit} className="space-y-4">
            <Input label="Marka" value={editForm.make} onChange={(e) => setEditForm({ ...editForm, make: e.target.value })} required />
            <Input label="Model" value={editForm.model} onChange={(e) => setEditForm({ ...editForm, model: e.target.value })} required />
            <Input label="İl" type="number" value={editForm.year} onChange={(e) => setEditForm({ ...editForm, year: Number(e.target.value) })} required />
            <Input label="Qeydiyyat nişanı" value={editForm.plateNumber} onChange={(e) => setEditForm({ ...editForm, plateNumber: e.target.value })} required />
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => setEditOpen(false)}>Ləğv et</Button>
              <Button type="submit" variant="warning" loading={editLoading}>Yenilə</Button>
            </div>
          </form>
        </Modal>

        <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Nəqliyyat Vasitəsini Sil">
          <p className="text-gray-400 mb-6">Bu nəqliyyat vasitəsini silmək istədiyinizə əminsiniz?</p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Ləğv et</Button>
            <Button variant="danger" loading={deleteLoading} onClick={handleDelete}>Sil</Button>
          </div>
        </Modal>
      </div>
    </PageTransition>
  );
}
