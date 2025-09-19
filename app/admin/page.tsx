// app/admin/page.tsx
'use client';

import Link from 'next/link';
import AuthGate from '@/components/AuthGate';
import { useProducts } from '@/hooks/useProducts';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where, limit, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { Sale } from '@/lib/types/sale';
import { Pig } from '@/lib/types/pig';
import { formatCRC } from '@/lib/format';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';


// --- Componente para las tarjetas de estadísticas ---
const StatCard = ({ title, value, icon, href }: { title: string, value: string | number, icon: React.ReactNode, href: string }) => (
  <Link href={href} className="card p-5 flex items-center gap-4 transition hover:shadow-xl hover:-translate-y-1">
    <div className="bg-rose-100 p-3 rounded-full">
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-[#2B2A28]">{value}</p>
      <h3 className="text-sm font-medium text-gray-500">{title}</h3>
    </div>
  </Link>
);

// --- Iconos para el dashboard ---
const ProductIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>;
const PigIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
const SaleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;


export default function AdminDashboardPage() {
  const { items: products, loading: productsLoading } = useProducts();
  const [sales, setSales] = useState<Sale[]>([]);
  const [pigs, setPigs] = useState<Pig[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const salesQuery = query(collection(db, 'sales'), orderBy('saleDate', 'desc'), limit(5));
    const pigsQuery = query(collection(db, 'pigs'));

    const unsubSales = onSnapshot(salesQuery, (snapshot) => {
      setSales(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale)));
      setLoading(productsLoading);
    });

    const unsubPigs = onSnapshot(pigsQuery, (snapshot) => {
      setPigs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Pig)));
    });

    return () => {
      unsubSales();
      unsubPigs();
    };
  }, [productsLoading]);

  const pigsAvailable = pigs.filter(p => p.status === 'disponible').length;
  const lowStockProducts = products.filter(p => p.stock && p.stock > 0 && p.stock < 5);

  return (
    <AuthGate>
      <div className="space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-[#8B5E34]">Dashboard</h1>
          <p className="text-md text-[#6B625B] mt-1">Resumen del estado de tu sitio.</p>
        </header>

        {/* --- Sección de Estadísticas --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard title="Productos en Tienda" value={loading ? '...' : products.length} icon={<ProductIcon />} href="/admin/products" />
          <StatCard title="Cerditos Disponibles" value={loading ? '...' : pigsAvailable} icon={<PigIcon />} href="/admin/pigs" />
          <StatCard title="Ventas Recientes" value={loading ? '...' : sales.length} icon={<SaleIcon />} href="/admin/ventas" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* --- Columna de Ventas Recientes --- */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[#8B5E34]">Últimas Ventas</h2>
            <div className="card p-0 overflow-hidden border border-gray-200">
              {sales.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                  {sales.map(sale => (
                    <li key={sale.id} className="p-4 flex justify-between items-center">
                      <div>
                        <p className="font-semibold">{sale.customerName}</p>
                        <p className="text-sm text-gray-500">{sale.pigName}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold font-mono">{formatCRC(sale.price)}</p>
                        <p className="text-xs text-gray-400">{format(sale.saleDate.toDate(), 'dd MMM yyyy', { locale: es })}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                 <p className="p-6 text-center text-gray-500">No hay ventas recientes.</p>
              )}
            </div>
          </div>

          {/* --- Columna de Bajo Stock --- */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[#8B5E34]">Productos con Bajo Stock</h2>
             <div className="card p-0 overflow-hidden border border-gray-200">
              {lowStockProducts.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                  {lowStockProducts.map(product => (
                    <li key={product.id} className="p-4 flex justify-between items-center">
                       <div>
                        <p className="font-semibold">{product.name}</p>
                        <p className="text-sm text-yellow-600">¡Solo quedan {product.stock} unidades!</p>
                      </div>
                      <Link href={`/admin/products/edit/${product.id}`} className="btn-ghost text-xs px-3 py-1.5 border border-gray-300">
                        Gestionar
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                 <p className="p-6 text-center text-gray-500">Ningún producto tiene bajo stock.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AuthGate>
  );
}