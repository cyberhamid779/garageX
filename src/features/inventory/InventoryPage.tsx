import { useState, useEffect, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Package, AlertCircle, RefreshCw, Plus, ArrowDownUp, ArrowUpRight } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { Modal } from '../../components/ui/Modal';
import { partService } from '../../services/part';
import { inventoryService } from '../../services/inventory';
import type { PartResponse } from '../../types/part';
import type { StockMovementResponse } from '../../types/inventory';
import { MOVEMENT_TYPE_LABELS } from '../../types/inventory';
import { AxiosError } from 'axios';
import type { BaseResponse } from '../../types/common';

interface PartStock {
  part: PartResponse;
  stock: number;
  movements: StockMovementResponse[];
}

function calculateStock(movements: StockMovementResponse[]): number {
  return movements.reduce((sum, m) => {
    if (m.movementType === 1) return sum + m.quantity;
    if (m.movementType === 2) return sum - m.quantity;
    return sum + m.quantity;
  }, 0);
}

export function InventoryPage() {
  const [partStocks, setPartStocks] = useState<PartStock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [actionModal, setActionModal] = useState<{ type: 'receive' | 'adjust' | 'issue'; partId: number; partName: string } | null>(null);
  const [actionForm, setActionForm] = useState({ quantity: 0, note: '' });
  const [actionLoading, setActionLoading] = useState(false);

  const [historyModal, setHistoryModal] = useState<PartStock | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const pRes = await partService.getAll();
      if (!pRes.data.success) { setError(pRes.data.message); setLoading(false); return; }
      const parts = pRes.data.data;

      const stockData: PartStock[] = [];
      for (const part of parts) {
        try {
          const mRes = await inventoryService.getMovements(part.id);
          const movements = mRes.data.success ? mRes.data.data : [];
          stockData.push({ part, stock: calculateStock(movements), movements });
        } catch {
          stockData.push({ part, stock: 0, movements: [] });
        }
      }
      setPartStocks(stockData);
    } catch { setError('Məlumatlar yüklənmədi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { if (msg) { const t = setTimeout(() => setMsg(''), 4000); return () => clearTimeout(t); } }, [msg]);

  const handleAction = async (e: FormEvent) => {
    e.preventDefault();
    if (!actionModal) return;
    setActionLoading(true);
    try {
      let res;
      if (actionModal.type === 'receive') {
        res = await inventoryService.receiveStock({ partId: actionModal.partId, quantity: actionForm.quantity, note: actionForm.note || undefined });
      } else if (actionModal.type === 'adjust') {
        res = await inventoryService.adjustStock({ partId: actionModal.partId, quantity: actionForm.quantity, reason: actionForm.note });
      } else {
        res = await inventoryService.issueStock({ partId: actionModal.partId, quantity: actionForm.quantity, reason: actionForm.note });
      }
      if (res.data.success) { setActionModal(null); setActionForm({ quantity: 0, note: '' }); setMsg('Əməliyyat uğurla tamamlandı'); fetchData(); }
      else setMsg(res.data.message);
    } catch (err) { setMsg((err as AxiosError<BaseResponse>).response?.data?.message || 'Xəta'); }
    finally { setActionLoading(false); }
  };

  const getStockLevelInfo = (stock: number) => {
    if (stock <= 5) return { label: 'Az stok', color: 'text-amber-400', bg: 'bg-amber-500/10' };
    if (stock > 20) return { label: 'Yaxşı', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
    return { label: 'Normal', color: 'text-gray-400', bg: 'bg-white/5' };
  };

  const actionTitles = { receive: 'Stok Əlavə Et', adjust: 'Stok Düzəlişi', issue: 'Stok Çıxar' };

  if (loading) return <PageTransition><div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-2 border-white/20 border-t-white rounded-full" /></div></PageTransition>;
  if (error) return <PageTransition><div className="flex flex-col items-center justify-center h-64 gap-4"><AlertCircle size={40} className="text-gray-600" /><p className="text-gray-500">{error}</p><Button onClick={fetchData} variant="ghost"><RefreshCw size={16} className="mr-2" />Yenidən yüklə</Button></div></PageTransition>;

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Anbar İdarəetməsi</h1>
        </div>

        {msg && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/5 border border-[#2a2a2a] rounded-xl px-4 py-3"><p className="text-sm text-gray-300">{msg}</p></motion.div>}

        {partStocks.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-16">
            <Package size={48} className="text-gray-700 mb-4" />
            <p className="text-gray-500">Anbar boşdur</p>
            <p className="text-gray-600 text-sm mt-1">Əvvəlcə ehtiyat hissələri əlavə edin</p>
          </Card>
        ) : (
          <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {partStocks.map((ps) => {
              const level = getStockLevelInfo(ps.stock);
              return (
                <motion.div key={ps.part.id} variants={item}>
                  <Card hover className="cursor-pointer" onClick={() => setHistoryModal(ps)}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-white font-medium text-sm">{ps.part.name}</p>
                        <p className="text-gray-600 text-xs">{ps.part.partNumber}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-lg ${level.bg} ${level.color}`}>{level.label}</span>
                    </div>
                    <p className="text-4xl font-bold text-white mb-1">{ps.stock}</p>
                    <p className="text-xs text-gray-600 mb-4">Vahid qiymət: {ps.part.unitPrice.toFixed(2)} ₼</p>
                    <div className="flex gap-2">
                      <Button variant="success" className="text-xs px-2.5 py-1.5" onClick={(e: React.MouseEvent) => { e.stopPropagation(); setActionModal({ type: 'receive', partId: ps.part.id, partName: ps.part.name }); setActionForm({ quantity: 0, note: '' }); }}>
                        <Plus size={12} className="mr-1" />Əlavə
                      </Button>
                      <Button variant="warning" className="text-xs px-2.5 py-1.5" onClick={(e: React.MouseEvent) => { e.stopPropagation(); setActionModal({ type: 'adjust', partId: ps.part.id, partName: ps.part.name }); setActionForm({ quantity: 0, note: '' }); }}>
                        <ArrowDownUp size={12} className="mr-1" />Düzəliş
                      </Button>
                      <Button variant="danger" className="text-xs px-2.5 py-1.5" onClick={(e: React.MouseEvent) => { e.stopPropagation(); setActionModal({ type: 'issue', partId: ps.part.id, partName: ps.part.name }); setActionForm({ quantity: 0, note: '' }); }}>
                        <ArrowUpRight size={12} className="mr-1" />Çıxar
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Action Modal */}
        <Modal open={!!actionModal} onClose={() => setActionModal(null)} title={actionModal ? `${actionTitles[actionModal.type]} — ${actionModal.partName}` : ''}>
          <form onSubmit={handleAction} className="space-y-4">
            <Input label="Miqdar" type="number" value={actionForm.quantity} onChange={(e) => setActionForm({ ...actionForm, quantity: Number(e.target.value) })} required />
            <Textarea label={actionModal?.type === 'receive' ? 'Qeyd (isteğe bağlı)' : 'Səbəb'} value={actionForm.note} onChange={(e) => setActionForm({ ...actionForm, note: e.target.value })} required={actionModal?.type !== 'receive'} />
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => setActionModal(null)}>Ləğv et</Button>
              <Button type="submit" loading={actionLoading}>Təsdiqlə</Button>
            </div>
          </form>
        </Modal>

        {/* History Modal */}
        <Modal open={!!historyModal} onClose={() => setHistoryModal(null)} title={historyModal ? `${historyModal.part.name} — Hərəkət Tarixçəsi` : ''}>
          {historyModal && historyModal.movements.length === 0 ? (
            <p className="text-gray-600 text-sm">Hərəkət yoxdur</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#2a2a2a] max-h-80">
              <table className="w-full">
                <thead><tr className="bg-[#111] border-b border-[#2a2a2a]">
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Tip</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Miqdar</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Qeyd</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Tarix</th>
                </tr></thead>
                <tbody>
                  {historyModal?.movements.map(m => (
                    <tr key={m.id} className="border-b border-[#2a2a2a] last:border-b-0">
                      <td className="px-4 py-3 text-sm text-gray-300">{MOVEMENT_TYPE_LABELS[m.movementType] || '—'}</td>
                      <td className="px-4 py-3 text-sm text-white font-medium">{m.quantity}</td>
                      <td className="px-4 py-3 text-sm text-gray-400">{m.note || '—'}</td>
                      <td className="px-4 py-3 text-sm text-gray-400">{new Date(m.createdAt).toLocaleDateString('az-AZ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Modal>
      </div>
    </PageTransition>
  );
}
