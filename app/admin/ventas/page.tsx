"use client";

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, doc, getDoc } from 'firebase/firestore'; 
import { db } from '@/lib/firebase/client';
import { Sale } from '@/lib/types/sale';
import AuthGate from '@/components/AuthGate';
import SalesTable from '@/components/admin/SalesTable';
import SalesModal from '@/components/admin/SalesModal';
import { addSale, updateSale, deleteSale } from '@/lib/firebase/sales';
import { useAdminGate } from '@/hooks/useAdmins';
import toast from 'react-hot-toast';

export default function VentasPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saleToEdit, setSaleToEdit] = useState<Sale | null>(null);
  const { user } = useAdminGate();
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (user) {
      const checkRole = async () => {
        const adminRef = doc(db, 'admins', user.uid);
        const docSnap = await getDoc(adminRef);
        if (docSnap.exists() && docSnap.data().role === 'owner') {
          setIsOwner(true);
        }
      };
      checkRole();
    }
  }, [user]);

  useEffect(() => {
    const q = query(collection(db, 'sales'), orderBy('saleDate', 'desc'));
    const unsubscribe = onSnapshot(q, 
      (querySnapshot) => {
        const salesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale));
        setSales(salesData);
        setLoading(false);
      }, 
      (error) => {
        console.error("Error al cargar las ventas: ", error);
        toast.error("No se pudieron cargar las ventas. Revisa tus reglas de Firestore.");
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleOpenModal = (sale: Sale | null = null) => {
    setSaleToEdit(sale);
    setIsModalOpen(true);
  };
  
  const handleSaveSale = async (saleData: Omit<Sale, 'id'>, saleId?: string) => {
    const promise = saleId ? updateSale(saleId, saleData) : addSale(saleData);
    toast.promise(promise, {
      loading: 'Guardando venta...',
      success: `Venta ${saleId ? 'actualizada' : 'creada'} con éxito.`,
      error: 'No se pudo guardar la venta.',
    });
  };

  const handleDeleteSale = async (saleId: string) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar esta venta? Esta acción revertirá el estado del cerdito a 'disponible'.")) {
      const promise = deleteSale(saleId);
      toast.promise(promise, {
        loading: 'Eliminando venta...',
        success: 'Venta eliminada.',
        error: 'No se pudo eliminar la venta.',
      });
    }
  };

  if (loading) {
    return <AuthGate><div className="text-center py-10"><p>Cargando ventas...</p></div></AuthGate>;
  }

  return (
    <AuthGate>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#8B5E34]">Gestión de Ventas</h1>
            <p className="text-md text-[#6B625B] mt-1">Supervisa y administra todas las adopciones.</p>
          </div>
          <button onClick={() => handleOpenModal()} className="btn-primary">
            + Nueva Venta
          </button>
        </header>
        
        <SalesTable sales={sales} onEdit={handleOpenModal} onDelete={handleDeleteSale} isOwner={isOwner} />

        <SalesModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveSale}
          saleToEdit={saleToEdit}
        />
      </div>
    </AuthGate>
  );
}