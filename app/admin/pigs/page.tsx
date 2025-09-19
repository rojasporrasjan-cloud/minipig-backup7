"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import Link from "next/link";
import { Pig, PigStatus } from "@/lib/types/pig";
import { useAdminGate } from "@/hooks/useAdmins";
import AuthGate from "@/components/AuthGate";
import { deletePigById } from "@/lib/firebase/pigs";
import toast from 'react-hot-toast'; // Importamos la librería de notificaciones

// Componente de insignia de estado (sin cambios)
const StatusBadge = ({ status }: { status?: PigStatus }) => {
    const statusStyles: { [key in PigStatus]: string } = {
        disponible: 'bg-green-100 text-green-800',
        reservado: 'bg-yellow-100 text-yellow-800',
        vendido: 'bg-indigo-100 text-indigo-800',
    };
    const text = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Desconocido';
    const style = status ? statusStyles[status] : 'bg-gray-200 text-gray-800';
    return (
        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${style}`}>
            {text}
        </span>
    );
};

export default function AdminPigsPage() {
    const { loading: authLoading, allowed } = useAdminGate();
    const [pigs, setPigs] = useState<Pig[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        if (!authLoading && !allowed) { router.push("/"); return; }
        if (allowed) {
            const unsub = onSnapshot(collection(db, "pigs"), (snapshot) => {
                const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Pig));
                setPigs(docs);
                setLoading(false);
            });
            return () => unsub();
        }
    }, [authLoading, allowed, router]);

    const toggleVisibility = async (pig: Pig) => {
        const newVisibility = pig.visibility === 'public' ? 'private' : 'public';
        const promise = updateDoc(doc(db, "pigs", pig.id!), { visibility: newVisibility });
        
        // Notificación optimista
        toast.promise(promise, {
           loading: 'Cambiando visibilidad...',
           success: `Ahora es ${newVisibility === 'public' ? 'Público' : 'Privado'}.`,
           error: 'No se pudo cambiar la visibilidad.',
        });
    };

    // --- FUNCIÓN DE ELIMINAR ACTUALIZADA ---
    const handleDelete = async (pigId: string) => {
        // Usamos una notificación toast para confirmar, en lugar de window.confirm
        toast((t) => (
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm font-medium">¿Seguro que quieres eliminar este cerdito?</p>
            <p className="text-xs text-gray-500">Esta acción es irreversible.</p>
            <div className="flex gap-3 mt-2">
              <button
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-1.5 px-3 rounded-md"
                onClick={() => {
                  const promise = deletePigById(pigId).then(() => toast.dismiss(t.id));
                  toast.promise(promise, {
                    loading: 'Eliminando...',
                    success: 'Cerdito eliminado.',
                    error: 'No se pudo eliminar.',
                  });
                }}
              >
                Sí, eliminar
              </button>
              <button
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs py-1.5 px-3 rounded-md"
                onClick={() => toast.dismiss(t.id)}
              >
                Cancelar
              </button>
            </div>
          </div>
        ), {
          duration: 6000, // La notificación se queda más tiempo para dar chance de responder
        });
    };

    if (loading || authLoading) return <p className="p-8">Cargando cerditos...</p>;

    return (
        <AuthGate>
            <div className="space-y-6">
                <header className="flex items-center justify-between">
                    <div><h1 className="text-3xl font-bold tracking-tight text-[#8B5E34]">Gestión de Cerditos</h1></div>
                    <Link href="/admin/pigs/new" className="btn-primary">+ Nuevo Cerdito</Link>
                </header>
                <div className="card p-0 overflow-hidden">
                    <table className="min-w-full text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Nombre</th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Estado</th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Visibilidad</th>
                                <th className="px-4 py-3 text-right font-semibold text-gray-600">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {pigs.map((pig) => (
                                <tr key={pig.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-800">{pig.name}</td>
                                    <td className="px-4 py-3"><StatusBadge status={pig.status} /></td>
                                    <td className="px-4 py-3">
                                        <button onClick={() => toggleVisibility(pig)} className={`text-xs font-bold py-1 px-2 rounded-full ${pig.visibility === 'public' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'}`}>
                                            {pig.visibility === 'public' ? 'PÚBLICO' : 'PRIVADO'}
                                        </button>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-4">
                                            <Link href={`/admin/pigs/edit/${pig.id}`} className="font-medium text-pink-600 hover:text-pink-800 transition">Editar</Link>
                                            <button onClick={() => handleDelete(pig.id!)} className="text-red-500 hover:text-red-700" title="Eliminar Cerdito">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthGate>
    );
}