// components/home/FeaturedPigs.tsx
'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { Pig } from '@/lib/types/pig';
import PigCard from '@/components/PigCard';
import CardSkeleton from '@/components/CardSkeleton';

const WHATSAPP_NUMBER = "50672752645";

function waUrl(message: string, utm: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}&${utm}`;
}

export default function FeaturedPigs() {
  const [pigs, setPigs] = useState<Pig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFeaturedPigs = async () => {
      try {
        setError(null);
        const pigsRef = collection(db, 'pigs');
        // Los 3 más recientes, públicos y disponibles
        const q = query(
          pigsRef,
          where('visibility', '==', 'public'),
          where('status', '==', 'disponible'),
          orderBy('createdAt', 'desc'),
          limit(3)
        );
        const querySnapshot = await getDocs(q);
        const featuredPigs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Pig));
        setPigs(featuredPigs);
      } catch (e) {
        console.error("Error al cargar los cerditos destacados:", e);
        setError("No pudimos cargar los cerditos destacados en este momento.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedPigs();
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-brand-dark">Disponibles para Adopción</h2>
          <p className="mt-1 text-brand-text-muted">Nuestros mini pigs más recientes, listos para conocerte.</p>
        </div>
        <Link
          href="/adopciones"
          className="hidden sm:inline-flex btn-outline-pig px-4 py-2 text-sm"
          aria-label="Ver todos los mini pigs disponibles"
          title="Ver todos"
        >
          Ver todos
        </Link>
      </div>

      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : error ? (
          <div className="sm:col-span-2 lg:col-span-3 text-center py-10 rounded-lg bg-white/80 border border-brand-border">
            <p className="text-brand-dark font-medium">Hubo un problema</p>
            <p className="text-sm text-brand-text-muted mt-1">{error}</p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <Link href="/adopciones" className="btn-outline-pig">Intentar de nuevo</Link>
              <a
                href={waUrl("Hola 👋, no puedo ver los cerditos destacados. ¿Me ayudan?", "utm_source=home&utm_medium=featured_error&utm_campaign=help")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-green-600 px-4 py-2 text-white text-sm font-semibold shadow-sm transition hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
              >
                WhatsApp
              </a>
            </div>
          </div>
        ) : pigs.length > 0 ? (
          pigs.map((pig) => <PigCard key={pig.id} pig={pig} />)
        ) : (
          <div className="sm:col-span-2 lg:col-span-3 text-center py-10 rounded-lg bg-white/80 border border-brand-border">
            <p className="text-brand-dark font-medium">No hay cerditos destacados en este momento</p>
            <p className="text-sm text-brand-text-muted mt-2">¡Vuelve a consultar pronto o escríbenos y te avisamos!</p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <Link href="/adopciones" className="btn-outline-pig">Ver otros</Link>
              <a
                href={waUrl("Hola 👋, avísenme cuando haya mini pigs disponibles 🐷", "utm_source=home&utm_medium=featured_empty&utm_campaign=notify")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-green-600 px-4 py-2 text-white text-sm font-semibold shadow-sm transition hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
              >
                Recibir aviso por WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>

      {/* CTA secundario para mobile */}
      <div className="mt-6 sm:hidden text-center">
        <Link href="/adopciones" className="btn-outline-pig inline-flex">
          Ver todos
        </Link>
      </div>
    </section>
  );
}
