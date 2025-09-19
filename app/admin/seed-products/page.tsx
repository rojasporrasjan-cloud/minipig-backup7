// app/admin/seed-products/page.tsx
'use client';

import { upsertProduct } from '@/lib/firestore/products';
import { Product } from '@/lib/types';
import { useState } from 'react';

const demo: Omit<Product, 'createdAt'|'updatedAt'>[] = [
  { id: 'food-premium',  name: 'Pellets premium 5kg', priceCRC: 22900, category: 'Alimento',  tag: 'Top ventas', short: 'Nutrición balanceada para mini pigs.', inStock: true,  featured: true },
  { id: 'bowl',          name: 'Plato antideslizante', priceCRC: 7900,  category: 'Accesorios', tag: 'Nuevo',      short: 'Estable y fácil de limpiar.',     inStock: true,  featured: false },
  { id: 'harness-m',     name: 'Arnés + correa (M)',   priceCRC: 12500, category: 'Accesorios', tag: 'Popular',    short: 'Paseos seguros y cómodos.',       inStock: true,  featured: true },
  { id: 'bed-ortho',     name: 'Cama ortopédica',      priceCRC: 29900, category: 'Camas',      tag: 'Confort',    short: 'Soporte y descanso profundo.',     inStock: true,  featured: false },
  { id: 'shampoo-soft',  name: 'Shampoo suave 250ml',  priceCRC: 6900,  category: 'Higiene',                      short: 'Limpieza delicada y brillo natural.', inStock: true, featured: false },
  { id: 'toalla-secado', name: 'Toalla de secado rápido', priceCRC: 5400, category: 'Higiene',                  short: 'Suave y ultra absorbente.',         inStock: true,  featured: false },
  { id: 'juguete-mordida', name: 'Juguete de mordida', priceCRC: 3800,  category: 'Accesorios',                 short: 'Entretenimiento y estimulación.',   inStock: false, featured: false },
  { id: 'mantita-invierno', name: 'Mantita invierno',  priceCRC: 9900,  category: 'Camas',                      short: 'Abrigo y confort para dormir.',     inStock: true,  featured: false },
];

export default function SeedProductsPage() {
  const [status, setStatus] = useState<string>('');

  async function seed() {
    try {
      setStatus('Cargando productos demo…');
      for (const p of demo) {
        await upsertProduct(p);
      }
      setStatus('✅ Productos demo cargados. Abre /tienda para verlos.');
    } catch (e: any) {
      setStatus('❌ Error: ' + (e?.message ?? 'desconocido'));
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-rose-950">Seed de productos (solo admins)</h1>
      <p className="mt-2 text-sm text-[#5B524C]">
        Este paso crea productos de ejemplo en <code>/products</code>. Asegúrate de estar logueado como admin/owner y tener reglas publicadas.
      </p>
      <button
        onClick={seed}
        className="mt-4 rounded-md bg-rose-900 text-white px-4 py-2 text-sm hover:bg-rose-800"
      >
        Cargar demo
      </button>
      {status && <p className="mt-3 text-sm text-rose-800">{status}</p>}
    </main>
  );
}
