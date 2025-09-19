// app/admin/products/page.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useProducts } from '@/hooks/useProducts';
import { Product } from '@/lib/types';
import { formatCRC } from '@/lib/format';
import { deleteProduct } from '@/lib/firestore/products';
import AuthGate from '@/components/AuthGate';
import toast from 'react-hot-toast';

// --- Iconos para una mejor interfaz ---
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const AddIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;


export default function AdminProductsPage() {
  const { items: products, loading } = useProducts();

  const handleDelete = (product: Product) => {
    toast((t) => (
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="font-medium">¿Eliminar "{product.name}"?</p>
        <p className="text-sm text-gray-600">Esta acción no se puede deshacer.</p>
        <div className="flex gap-3 mt-3">
          <button
            className="btn-primary bg-red-600 hover:bg-red-700 text-xs px-4 py-1.5"
            onClick={() => {
              const promise = deleteProduct(product.id);
              toast.promise(promise, {
                loading: 'Eliminando...',
                success: 'Producto eliminado.',
                error: 'No se pudo eliminar.',
              });
              toast.dismiss(t.id);
            }}
          >
            Sí, eliminar
          </button>
          <button
            className="btn-ghost bg-gray-100 hover:bg-gray-200 text-xs px-4 py-1.5"
            onClick={() => toast.dismiss(t.id)}
          >
            Cancelar
          </button>
        </div>
      </div>
    ), {
      duration: 6000,
    });
  };

  if (loading) {
    return <AuthGate><div className="text-center py-10">Cargando productos...</div></AuthGate>;
  }
  
  return (
    <AuthGate>
      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#8B5E34]">Gestión de Productos</h1>
            <p className="text-md text-[#6B625B] mt-1">Crea, edita y elimina los artículos de tu tienda.</p>
          </div>
          <Link href="/admin/products/new" className="btn-primary">
            <AddIcon />
            <span>Nuevo Producto</span>
          </Link>
        </header>

        <div className="card p-0 overflow-hidden border border-gray-200 shadow-lg">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Nombre</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Categoría</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Precio</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Estado</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-600">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800">{product.name}</td>
                    <td className="px-4 py-3 text-gray-600">{product.category}</td>
                    <td className="px-4 py-3 text-gray-600 font-mono">{formatCRC(product.priceCRC)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${product.inStock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {product.inStock ? 'En Stock' : 'Agotado'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-4">
                        <Link href={`/admin/products/edit/${product.id}`} className="font-medium text-pink-600 hover:text-pink-800 transition flex items-center gap-1.5">
                          <EditIcon />
                          Editar
                        </Link>
                        <button
                          onClick={() => handleDelete(product)}
                          className="text-red-500 hover:text-red-700 transition flex items-center gap-1.5"
                          title="Eliminar Producto"
                        >
                           <DeleteIcon/>
                           Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && (
              <p className="p-8 text-center text-gray-500">Aún no has creado ningún producto.</p>
            )}
          </div>
        </div>
      </div>
    </AuthGate>
  );
}