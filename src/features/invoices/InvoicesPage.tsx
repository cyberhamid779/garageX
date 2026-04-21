import { FileText } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card } from '../../components/ui/Card';

export function InvoicesPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">Fakturalar</h1>
        <Card className="flex flex-col items-center justify-center py-16">
          <FileText size={48} className="text-gray-700 mb-4" />
          <p className="text-gray-500 text-lg font-medium">Tezliklə</p>
          <p className="text-gray-600 text-sm mt-1">Faktura idarəetmə modulu tezliklə aktivləşdiriləcək</p>
          <p className="text-gray-700 text-xs mt-4">Bu bölmədə faktura yaratma, izləmə və idarəetmə funksiyaları olacaq</p>
        </Card>
      </div>
    </PageTransition>
  );
}
