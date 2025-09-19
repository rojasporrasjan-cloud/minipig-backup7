"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import BackButton from "@/components/BackButton";
import AuthGate from "@/components/AuthGate";
import { PigStatus } from "@/lib/types/pig";
import { uploadImage } from "@/lib/firebase/storage";
import toast from "react-hot-toast";
import ImageUploader from "@/components/admin/ImageUploader";

export default function NewPigPage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [form, setForm] = useState({
    name: "",
    priceCRC: 0,
    ageMonths: 2,
    sex: "",
    description: "",
    status: 'disponible' as PigStatus,
    visibility: 'public' as 'public' | 'private',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === 'priceCRC' || name === 'ageMonths' ? Number(value) : value }));
  };
  
  const handleImagesChange = (files: File[]) => {
    setImageFiles(files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("El nombre del cerdito es obligatorio.");
      return;
    }
    if (!form.sex) {
      toast.error("Por favor, selecciona el sexo del cerdito.");
      return;
    }
    
    // --- REGLA DE IMAGEN DESACTIVADA ---
    // if (imageFiles.length === 0) {
    //   toast.error("Debes añadir al menos una imagen del cerdito.");
    //   return;
    // }

    setIsSaving(true);
    const toastId = toast.loading('Iniciando guardado...');

    try {
      let imageUrls: string[] = [];
      if (imageFiles.length > 0) {
        toast.loading(`Subiendo ${imageFiles.length} imágenes...`, { id: toastId });
        imageUrls = await Promise.all(
          imageFiles.map(file => uploadImage(file, 'pigs'))
        );
      }

      toast.loading('Creando expediente en la base de datos...', { id: toastId });
      await addDoc(collection(db, "pigs"), {
        ...form,
        name_lowercase: form.name.toLowerCase(),
        images: imageUrls, // Guardará un array vacío si no hay imágenes
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      toast.success('¡Cerdito añadido con éxito!', { id: toastId });
      router.push("/admin/pigs");

    } catch (err: any) {
      console.error(err);
      toast.error(`Error: ${err.message || 'No se pudo crear el cerdito.'}`, { id: toastId });
      setIsSaving(false);
    }
  };

  return (
    <AuthGate>
      <div className="max-w-2xl mx-auto">
        <div className="mb-4"><BackButton href="/admin/pigs" label="← Volver a Cerditos" /></div>
        <header className="mb-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#8B5E34]">Nuevo Cerdito 🐷</h1>
        </header>
        <form onSubmit={handleSubmit} className="card p-6 space-y-6">
          <ImageUploader existingImages={[]} onImagesChange={handleImagesChange} />
          
          <div className="border-t pt-6 space-y-6">
            <div><label className="block text-sm font-medium text-gray-700">Nombre</label><input type="text" name="name" value={form.name} onChange={handleChange} className="mt-1 input-style" required /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-700">Precio (₡)</label><input type="number" name="priceCRC" value={form.priceCRC} onChange={handleChange} className="mt-1 input-style" required /></div>
              <div><label className="block text-sm font-medium text-gray-700">Edad (meses)</label><input type="number" name="ageMonths" value={form.ageMonths} onChange={handleChange} className="mt-1 input-style" required /></div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Sexo</label>
              <select name="sex" value={form.sex} onChange={handleChange} className="mt-1 input-style" required>
                <option value="">Seleccionar...</option>
                <option value="hembra">Hembra</option>
                <option value="macho">Macho</option>
              </select>
            </div>
            <div><label className="block text-sm font-medium text-gray-700">Descripción</label><textarea name="description" value={form.description} onChange={handleChange} className="mt-1 input-style" rows={4} /></div>
            <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700">Estado Inicial</label><select name="status" value={form.status} className="mt-1 input-style bg-gray-100" disabled><option value="disponible">Disponible</option></select></div>
                <div><label className="block text-sm font-medium text-gray-700">Visibilidad</label><select name="visibility" value={form.visibility} onChange={handleChange} className="mt-1 input-style"><option value="public">Público</option><option value="private">Privado</option></select></div>
            </div>
          </div>
          <div className="text-right border-t pt-6">
            <button type="submit" disabled={isSaving} className="btn-primary">
              {isSaving ? 'Guardando...' : 'Guardar Cerdito'}
            </button>
          </div>
        </form>
      </div>
    </AuthGate>
  );
}