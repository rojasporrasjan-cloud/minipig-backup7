// app/admin/layout.tsx
import "@/app/globals.css";
import Link from "next/link";
import { ReactNode } from "react";
import { Toaster } from 'react-hot-toast';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    // Este `div` se insertará DENTRO del `<body>` del layout principal,
    // por lo que NO debe contener etiquetas <html> o <body>.
    <div className="flex min-h-screen bg-[#F4F1EA] text-[#2B2A28]">
      <aside className="w-64 bg-[#FFF8F2] border-r p-6 space-y-8 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-[#8B5E34]">Panel de Control 🐽</h2>
        </div>
        <nav className="space-y-4 text-sm font-medium">
          <Link href="/admin" className="block hover:underline">🏠 Dashboard</Link>
          <Link href="/admin/pigs" className="block hover:underline">📋 Cerditos</Link>
          <Link href="/admin/products" className="block hover:underline">🛍️ Productos</Link>
          <Link href="/admin/ventas" className="block hover:underline">🛒 Ventas</Link>
          <Link href="/admin/finanzas" className="block hover:underline">💰 Finanzas</Link>
          <Link href="/admin/admins" className="block hover:underline">👥 Admins</Link>
          <Link href="/configuracion" className="block hover:underline">⚙️ Configuración</Link>
        </nav>
      </aside>
      
      {/* El contenido de cada página del admin se renderizará aquí */}
      <main className="flex-1 p-6 md:p-8 page-gradient-peach">
        <Toaster position="bottom-right" />
        {children}
      </main>
    </div>
  );
}