import { useState, useEffect, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { customerService } from '../../services/customer';
import type { CustomerResponse, CreateCustomerRequest } from '../../types/customer';
import { AxiosError } from 'axios';
import type { BaseResponse } from '../../types/common';

export function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateCustomerRequest>({ fullName: '', phoneNumber: '', email: '' });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<CreateCustomerRequest>({ fullName: '', phoneNumber: '', email: '' });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await customerService.getAll();
      if (res.data.success) setCustomers(res.data.data);
      else setError(res.data.message);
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
      const res = await customerService.create(createForm);
      if (res.data.success) { setCreateOpen(false); setCreateForm({ fullName: '', phoneNumber: '', email: '' }); setMsg('Müştəri uğurla yaradıldı'); fetchData(); }
      else setCreateError(res.data.message);
    } catch (err) { setCreateError((err as AxiosError<BaseResponse>).response?.data?.message || 'Xəta'); }
    finally { setCreateLoading(false); }
  };

  const openEdit = (c: CustomerResponse) => { setEditId(c.id); setEditForm({ fullName: c.fullName, phoneNumber: c.phoneNumber, email: c.email || '' }); setEditError(''); setEditOpen(true); };

  const handleEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editId) return;
    setEditLoading(true);
    setEditError('');
    try {
      const res = await customerService.update(editId, editForm);
      if (res.data.success) { setEditOpen(false); setMsg('Müştəri yeniləndi'); fetchData(); }
      else setEditError(res.data.message);
    } catch (err) { setEditError((err as AxiosError<BaseResponse>).response?.data?.message || 'Xəta'); }
    finally { setEditLoading(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      const res = await customerService.delete(deleteId);
      if (res.data.success) { setDeleteOpen(false); setMsg('Müştəri silindi'); fetchData(); }
      else setMsg(res.data.message);
    } catch (err) { setMsg((err as AxiosError<BaseResponse>).response?.data?.message || 'Silinmə xətası'); }
    finally { setDeleteLoading(false); }
  };

  const columns = [
    { key: 'id', header: 'ID' },
    { key: 'fullName', header: 'Ad Soyad' },
    { key: 'phoneNumber', header: 'Telefon' },
    { key: 'email', header: 'Email', render: (r: CustomerResponse) => r.email || '—' },
    { key: 'actions', header: '', render: (r: CustomerResponse) => (
      <div className="flex gap-2 justify-end">
        <Button variant="warning" onClick={(e: React.MouseEvent) => { e.stopPropagation(); openEdit(r); }} className="text-xs px-3 py-1.5"><Pencil size={14} /></Button>
        <Button variant="danger" onClick={(e: React.MouseEvent) => { e.stopPropagation(); setDeleteId(r.id); setDeleteOpen(true); }} className="text-xs px-3 py-1.5"><Trash2 size={14} /></Button>
      </div>
    )},
  ];

  if (loading) return <PageTransition><div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-2 border-white/20 border-t-white rounded-full" /></div></PageTransition>;
  if (error && customers.length === 0) return <PageTransition><div className="flex flex-col items-center justify-center h-64 gap-4"><AlertCircle size={40} className="text-gray-600" /><p className="text-gray-500">{error}</p><Button onClick={fetchData} variant="ghost"><RefreshCw size={16} className="mr-2" />Yenidən yüklə</Button></div></PageTransition>;

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Müştərilər</h1>
          <Button onClick={() => { setCreateForm({ fullName: '', phoneNumber: '', email: '' }); setCreateError(''); setCreateOpen(true); }}><Plus size={16} className="mr-2" />Yeni Müştəri</Button>
        </div>

        {msg && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/5 border border-[#2a2a2a] rounded-xl px-4 py-3"><p className="text-sm text-gray-300">{msg}</p></motion.div>}

        <Table columns={columns} data={customers} keyExtractor={(r) => r.id} />

        <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Yeni Müştəri">
          {createError && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4"><p className="text-sm text-red-400">{createError}</p></div>}
          <form onSubmit={handleCreate} className="space-y-4">
            <Input label="Ad Soyad" value={createForm.fullName} onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })} required />
            <Input label="Telefon" value={createForm.phoneNumber} onChange={(e) => setCreateForm({ ...createForm, phoneNumber: e.target.value })} required />
            <Input label="Email (isteğe bağlı)" type="email" value={createForm.email || ''} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value || undefined })} />
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>Ləğv et</Button>
              <Button type="submit" loading={createLoading}>Yarat</Button>
            </div>
          </form>
        </Modal>

        <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Müştərini Redaktə Et">
          {editError && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4"><p className="text-sm text-red-400">{editError}</p></div>}
          <form onSubmit={handleEdit} className="space-y-4">
            <Input label="Ad Soyad" value={editForm.fullName} onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })} required />
            <Input label="Telefon" value={editForm.phoneNumber} onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })} required />
            <Input label="Email (isteğe bağlı)" type="email" value={editForm.email || ''} onChange={(e) => setEditForm({ ...editForm, email: e.target.value || undefined })} />
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => setEditOpen(false)}>Ləğv et</Button>
              <Button type="submit" variant="warning" loading={editLoading}>Yenilə</Button>
            </div>
          </form>
        </Modal>

        <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Müştərini Sil">
          <p className="text-gray-400 mb-6">Bu müştərini silmək istədiyinizə əminsiniz?</p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Ləğv et</Button>
            <Button variant="danger" loading={deleteLoading} onClick={handleDelete}>Sil</Button>
          </div>
        </Modal>
      </div>
    </PageTransition>
  );
}
