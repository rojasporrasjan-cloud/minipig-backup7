// app/tienda/page.tsx
'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useProducts } from '@/hooks/useProducts';
import { Product, Category } from '@/lib/types';
import { formatCRC } from '@/lib/format';
import { useCart } from '@/hooks/useCart';
import { useFavorites } from '@/hooks/useFavorites';
import CardSkeleton from '@/components/CardSkeleton'; // <-- Importamos el skeleton

const CATEGORIES: ('Todos' | Category)[] = ['Todos', 'Alimento', 'Higiene', 'Accesorios', 'Camas'];
const SORTS = [
  { id: 'relevance', label: 'Relevancia' },
  { id: 'price-asc', label: 'Precio más bajo' },
  { id: 'price-desc', label: 'Precio más alto' },
  { id: 'new', label: 'Novedades' },
] as const;

export default function TiendaPage() {
  const { items, loading } = useProducts();
  const { add } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('Todos');
  const [sort, setSort] = useState<(typeof SORTS)[number]['id']>('relevance');
  const [onlyStock, setOnlyStock] = useState(false);

  const list = useMemo(() => {
    let filteredList = items.slice();

    if (cat !== 'Todos') filteredList = filteredList.filter(p => p.category === cat);
    if (onlyStock) filteredList = filteredList.filter(p => p.inStock);

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      filteredList = filteredList.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.short.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    if (sort === 'price-asc') filteredList.sort((a, b) => a.priceCRC - b.priceCRC);
    if (sort === 'price-desc') filteredList.sort((a, b) => b.priceCRC - a.priceCRC);
    if (sort === 'new') filteredList.sort((a, b) => (b.tag === 'Nuevo' ? 1 : 0) - (a.tag === 'Nuevo' ? 1 : 0));
    if (sort === 'relevance') filteredList.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));

    return filteredList;
  }, [items, cat, onlyStock, query, sort]);
  
  const pickEmoji = (p: Product) => {
    if (p.category === 'Alimento') return '🥣';
    if (p.category === 'Higiene') return '🧴';
    if (p.category === 'Accesorios') return '🧸';
    if (p.category === 'Camas') return '🛏️';
    return '🐷';
  };

  return (
    <main>
      <section className="bg-white/70 border-b border-brand-border">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-brand-dark">Tienda</h1>
          <p className="mt-2 text-brand-text-muted">
            Alimentación, higiene, accesorios y descanso para tu mini pig.
          </p>
          <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* ... se mantiene igual la sección de filtros ... */}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        {loading ? (
          // --- Usamos el SKELETON aquí ---
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-xl border border-brand-border bg-white/80 p-6 text-center text-brand-text-muted">
            No encontramos productos para tu búsqueda.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {list.map((p) => (
              <article key={p.id} className="card p-4 flex flex-col group">
                <div className="relative aspect-[4/3] grid place-items-center rounded-lg bg-gradient-to-tr from-rose-100 to-pink-100 text-6xl">
                  <span aria-hidden>{pickEmoji(p)}</span>
                   <button
                        onClick={() => toggleFavorite(p.id, p.name)}
                        className={`absolute top-2 right-2 bg-white/80 rounded-full p-1.5 text-xl transition-transform group-hover:scale-110 ${isFavorite(p.id) ? 'text-red-500' : 'text-gray-300 hover:text-red-400'}`}
                        aria-label={isFavorite(p.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                    >
                        {isFavorite(p.id) ? '❤️' : '🤍'}
                    </button>
                </div>
                <div className="mt-3 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-brand-dark flex-1">{p.name}</h3>
                    {p.tag && <span className="text-[11px] flex-shrink-0 rounded-full bg-brand-pink-light text-brand-dark px-2 py-0.5">{p.tag}</span>}
                  </div>
                  <p className="mt-1 text-sm text-brand-text-muted flex-grow">{p.short}</p>
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <div className="flex flex-col">
                    <span className="font-semibold text-brand-dark">{formatCRC(p.priceCRC)}</span>
                    <span className={`text-[11px] mt-0.5 inline-flex items-center gap-1 ${p.inStock ? 'text-green-700' : 'text-red-700'}`}>
                      {p.inStock ? 'En stock' : 'Agotado'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/tienda/${p.id}`} className="text-xs px-2.5 py-1.5 rounded-md border border-brand-border text-brand-dark hover:bg-brand-background">Ver</Link>
                    <button disabled={!p.inStock} onClick={() => add({ id: p.id, name: p.name, priceCRC: p.priceCRC }, 1)} className={'text-xs px-2.5 py-1.5 rounded-md ' + (p.inStock ? 'bg-brand-dark text-white hover:bg-opacity-80' : 'bg-gray-300 text-gray-600 cursor-not-allowed')}>Añadir</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}