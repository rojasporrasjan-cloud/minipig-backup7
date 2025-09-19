"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Product, Category, Tag } from '@/lib/types';
import { upsertProduct } from '@/lib/firestore/products';
import AuthGate from '@/components/AuthGate';
import BackButton from '@/components/BackButton';
import ImageUploader from '@/components/admin/ImageUploader';
import toast from 'react-hot-toast';
import { uploadImage } from '@/lib/firebase/storage';

const CATEGORIES: Category[] = ['Alimento', 'Higiene', 'Accesorios', 'Camas'];
const TAGS: (Tag | '')[] = ['', 'Top ventas', 'Nuevo', 'Popular', 'Confort'];

const initialFormState: Partial<Product> = {
  id: '', name: '', priceCRC: 0, category: 'Accesorios',
  tag: undefined, short: '', inStock: true, stock: 10,
  featured: false, images: []
};

export default function NewProductPage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [form, setForm] = useState(initialFormState);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    const checked = (e.target as HTMLInputElement).checked;

    setForm(prev => ({ 
      ...prev, 
      [name]: isCheckbox ? checked : ((name === 'priceCRC' || name === 'stock') ? Number(value) : value)
    }));
  };
  
  const handleImagesChange = (files: File[]) => {
    setImageFiles(files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.id || !form.id.trim().match(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)) {
      toast.error('El "ID (slug)" es obligatorio y solo puede contener minúsculas, números y guiones.');
      return;
    }

    setIsSaving(true);
    const toastId = toast.loading('Creando producto...');
    
    try {
      let imageUrls: string[] = [];
      if (imageFiles.length > 0) {
        toast.loading('Subiendo imágenes...', { id: toastId });
        imageUrls = await Promise.all(
          imageFiles.map(file => uploadImage(file, 'products'))
        );
      }

      const productData: Partial<Product> = {
        ...form,
        images: imageUrls,
        photoUrl: imageUrls[0] || null,
      };

      toast.loading('Guardando en la base de datos...', { id: toastId });
      await upsertProduct(productData);
      
      toast.success('¡Producto creado con éxito!', { id: toastId });
      router.push('/admin/products');

    } catch(err: any) {
      console.error(err);
      toast.error(`Error: ${err.message || 'No se pudo crear el producto.'}`, { id: toastId });
      setIsSaving(false);
    }
  };
  
  return (
    <AuthGate>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6"><BackButton href="/admin/products" label="← Volver a Productos" /></div>
        <header className="mb-6"><h1 className="text-3xl font-extrabold tracking-tight text-[#8B5E34]">Crear Nuevo Producto</h1></header>
        
        <form onSubmit={handleSubmit} className="card p-6 md:p-8 space-y-6">
          <ImageUploader existingImages={[]} onImagesChange={handleImagesChange} />
          <div className="border-t pt-6 space-y-6">
            <div><label htmlFor="id" className="block text-sm font-medium text-gray-700">ID (slug)</label><input id="id" type="text" name="id" value={form.id} onChange={handleChange} className="mt-1 input-style" required placeholder="ej: alimento-premium-5kg"/></div>
            <div><label>Nombre</label><input type="text" name="name" value={form.name || ''} onChange={handleChange} className="mt-1 input-style" required /></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div><label>Precio (₡)</label><input type="number" name="priceCRC" value={form.priceCRC || 0} onChange={handleChange} className="mt-1 input-style" required /></div>
              <div><label>Stock</label><input type="number" name="stock" value={form.stock || ''} onChange={handleChange} className="mt-1 input-style" placeholder="Ej: 10"/></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div><label>Categoría</label><select name="category" value={form.category || ''} onChange={handleChange} className="mt-1 input-style" required>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
              <div><label>Etiqueta</label><select name="tag" value={form.tag || ''} onChange={handleChange} className="mt-1 input-style">{TAGS.map(t => <option key={t} value={t}>{t || 'Ninguna'}</option>)}</select></div>
            </div>
            <div><label>Descripción</label><textarea name="short" value={form.short || ''} onChange={handleChange} className="mt-1 input-style" rows={3} required /></div>
            <div className="flex items-center space-x-8">
              <div className="flex items-center gap-3"><input id="inStock" type="checkbox" name="inStock" checked={!!form.inStock} onChange={handleChange} className="h-4 w-4 rounded" /><label htmlFor="inStock">En Stock</label></div>
              <div className="flex items-center gap-3"><input id="featured" type="checkbox" name="featured" checked={!!form.featured} onChange={handleChange} className="h-4 w-4 rounded" /><label htmlFor="featured">Destacado</label></div>
            </div>
          </div>
          <div className="text-right border-t pt-6">
            <button type="submit" disabled={isSaving} className="btn-primary">{isSaving ? 'Guardando...' : 'Crear Producto'}</button>
          </div>
        </form>
      </div>
    </AuthGate>
  );
}