// app/admin/finanzas/page.tsx
"use client";

import { useEffect, useState, useMemo } from 'react';
import { collection, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { Sale } from '@/lib/types/sale';
import AuthGate from '@/components/AuthGate';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { formatCRC } from '@/lib/format';
import IncomeChart from '@/components/admin/IncomeChart';
import CouponManager from '@/components/admin/CouponManager'; // <-- Importamos la nueva herramienta

const StatCard = ({ title, value, change }: { title: string, value: string, change?: string }) => (
  <div className="card p-6">
    <h3 className="text-sm font-medium text-gray-500">{title}</h3>
    <p className="mt-2 text-3xl font-bold text-brand-dark">{value}</p>
    {change && <p className="text-sm text-brand-text-muted mt-1">{change}</p>}
  </div>
);

export default function FinanzasPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'sales'), where('status', 'in', ['pagado', 'entregado']), orderBy('saleDate', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const salesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale));
      setSales(salesData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const financials = useMemo(() => {
    const totalRevenue = sales.reduce((acc, sale) => acc + sale.price, 0);
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthlyRevenue = sales
      .filter(sale => sale.saleDate.toDate() >= startOfMonth)
      .reduce((acc, sale) => acc + sale.price, 0);
    const monthlySalesCount = sales.filter(sale => sale.saleDate.toDate() >= startOfMonth).length;
    return { totalRevenue, monthlyRevenue, monthlySalesCount };
  }, [sales]);

  if (loading) {
    return <p className="p-8">Cargando datos financieros...</p>;
  }

  return (
    <AuthGate>
      <div className="space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-[#8B5E34]">Dashboard Financiero</h1>
          <p className="text-md text-[#6B625B] mt-1">
            Un resumen visual de los ingresos y el rendimiento de tus ventas.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard title="Ingresos Históricos" value={formatCRC(financials.totalRevenue)} />
          <StatCard title="Ingresos de este Mes" value={formatCRC(financials.monthlyRevenue)} change={`en ${format(new Date(), 'MMMM', { locale: es })}`} />
          <StatCard title="Ventas de este Mes" value={String(financials.monthlySalesCount)} change={`en ${format(new Date(), 'MMMM', { locale: es })}`} />
        </div>
        
        {/* --- NUEVO GESTOR DE CUPONES --- */}
        <CouponManager />
        
        <IncomeChart sales={sales} />
      </div>
    </AuthGate>
  );
}