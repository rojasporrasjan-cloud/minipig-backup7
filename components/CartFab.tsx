// components/CartFab.tsx
'use client';

import Link from 'next/link';
import { useCart } from '@/hooks/useCart';

export default function CartFab() {
  const { count } = useCart();

  return (
    <Link
      href="/tienda/cart"
      aria-label="Abrir carrito"
      className="fixed bottom-20 right-4 z-50 inline-flex h-12 w-12 items-center justify-center rounded-full bg-rose-900 text-white shadow-lg hover:bg-rose-800 transition"
      title="Carrito"
    >
      {/* Icono carrito */}
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M7 4h-2l-1 2v2h2v10h12v-10h2v-2l-1-2h-2v-2h-2v2h-6v-2h-2v2zm2 4h6v8h-6v-8z" />
      </svg>
      {count > 0 && (
        <span className="absolute -top-1 -right-1 min-w-5 h-5 rounded-full bg-green-500 text-[11px] px-1 flex items-center justify-center">
          {count}
        </span>
      )}
    </Link>
  );
}
