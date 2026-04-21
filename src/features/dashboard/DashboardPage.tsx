import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, FileText, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { dashboardService } from '../../services/dashboard';
import type { DashboardSummaryResponse } from '../../types/dashboard';

export function DashboardPage() {
  const [data, setData] = useState<DashboardSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardService.getSummary();
      if (res.data.success) {
        setData(res.data.data);
      } else {
        setError(res.data.message);
      }
    } catch {
      setError('Məlumatlar yüklənmədi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) {
    return (
      <PageTransition>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin h-8 w-8 border-2 border-white/20 border-t-white rounded-full" />
        </div>
      </PageTransition>
    );
  }

  if (error) {
    return (
      <PageTransition>
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <AlertCircle size={40} className="text-gray-600" />
          <p className="text-gray-500">{error}</p>
          <Button onClick={fetchData} variant="ghost"><RefreshCw size={16} className="mr-2" />Yenidən yüklə</Button>
        </div>
      </PageTransition>
    );
  }

  if (!data) return null;

  const jobOrderStats = [
    { label: 'Ümumi Sifarişlər', value: data.totalJobOrders },
    { label: 'Yaradılıb', value: data.createdJobOrders },
    { label: 'Davam edir', value: data.inProgressJobOrders },
    { label: 'Tamamlanıb', value: data.completedJobOrders },
    { label: 'Ləğv edilib', value: data.cancelledJobOrders },
  ];

  const invoiceStats = [
    { label: 'Ümumi Fakturalar', value: data.totalInvoices },
    { label: 'Ödənilmiş', value: data.paidInvoices },
    { label: 'Qismən ödənilmiş', value: data.partiallyPaidInvoices },
    { label: 'Təqdim edilmiş', value: data.issuedInvoices },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <PageTransition>
      <div className="space-y-8">
        <h1 className="text-2xl font-bold text-white">İdarə Paneli</h1>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList size={18} className="text-gray-500" />
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">İş Sifarişləri</h2>
          </div>
          <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {jobOrderStats.map((stat) => (
              <motion.div key={stat.label} variants={item}>
                <Card hover>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <FileText size={18} className="text-gray-500" />
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Fakturalar</h2>
          </div>
          <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {invoiceStats.map((stat) => (
              <motion.div key={stat.label} variants={item}>
                <Card hover>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-gray-500" />
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Gəlir İcmalı</h2>
          </div>
          <Card className="flex flex-col items-center justify-center py-16">
            <TrendingUp size={48} className="text-gray-700 mb-4" />
            <p className="text-gray-500 text-lg font-medium">Tezliklə</p>
            <p className="text-gray-600 text-sm mt-1">Aylıq və illik gəlir göstəriciləri bu bölmədə əks olunacaq</p>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}
