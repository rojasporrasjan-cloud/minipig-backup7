// app/(account)/mi-cuenta/page.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

import { useUserProfile } from '@/hooks/useUserProfile';
import { useFavorites } from '@/hooks/useFavorites';
import { useProducts } from '@/hooks/useProducts';

import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';

import type { Pig, Sale, Product } from '@/lib/types';
import ShareStoryModal from '@/components/account/ShareStoryModal';
import { formatCRC } from '@/lib/format';

/* ================== Iconos inline ================== */
const ChevronRight = () => (
  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 111.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
  </svg>
);
const HeartIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.1 21.35l-.1.1-.11-.1C7.14 17.24 4 14.39 4 11.28 4 9 5.79 7.2 8.05 7.2c1.22 0 2.4.56 3.15 1.44a4.23 4.23 0 013.15-1.44C18.21 7.2 20 9 20 11.28c0 3.11-3.14 5.96-7.9 10.07z"/>
  </svg>
);

/* ================== Tipos extendidos ================== */
interface PigWithDetails extends Pig {
  images?: string[];
  sex?: 'macho' | 'hembra' | string;
}

/* ================== Subcomponentes UI ================== */

/** Card de expediente en Mi Cuenta (SIN badges de estado/sexo/edad) */
function OwnedPigCard({ pig }: { pig: PigWithDetails }) {
  const imageUrl = pig.images?.[0] || '/og-pig.jpg';
  return (
    <Link
      href={`/adopciones/${pig.id}`}
      className="group relative block overflow-hidden rounded-xl"
      aria-label={`Ver expediente de ${pig.name}`}
      title={`Ver expediente de ${pig.name}`}
    >
      <div className="relative h-48 w-full">
        <Image
          src={imageUrl}
          alt={`Foto de ${pig.name}`}
          fill
          sizes="300px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* Overlay degradado (sin badges arriba) */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

      <div className="absolute bottom-0 left-0 p-4">
        <h3 className="font-bold text-lg text-white drop-shadow-md">{pig.name}</h3>
        <span className="mt-1 inline-block text-xs font-semibold text-black bg-white/80 px-2 py-1 rounded-full">
          Ver Expediente →
        </span>
      </div>
    </Link>
  );
}

/** Card de producto favorito (pequeña) */
function FavoriteProductCard({ product }: { product: Product }) {
  const emoji = product.category === 'Alimento' ? '🥣' : '🧸';
  return (
    <Link href={`/tienda/${product.id}`} className="group" aria-label={`Ver producto ${product.name}`} title={product.name}>
      <div className="card h-full p-2 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
        <div className="relative aspect-square w-full rounded-lg bg-gradient-to-tr from-rose-100 to-pink-100 text-4xl grid place-items-center">
          <span aria-hidden>{emoji}</span>
        </div>
        <h4 className="mt-2 text-xs text-center font-semibold text-brand-dark group-hover:text-brand-pink">
          {product.name}
        </h4>
      </div>
    </Link>
  );
}

/** Cupón con copiar código y CTA usar ahora */
function CouponDisplay({ coupon }: { coupon: Sale['welcomeCoupon'] }) {
  const code = coupon?.code || '—';
  const discount = coupon?.discount ?? 0;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('¡Código copiado!');
    } catch {
      toast('Copia el código: ' + code);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-lg bg-gradient-to-r from-yellow-300 to-amber-400 p-4 text-center text-amber-900 shadow-lg">
      <p className="text-xs font-bold uppercase tracking-wider">Tu Regalo de Bienvenida</p>
      <p className="font-mono text-2xl font-black my-1">{code}</p>
      <p className="text-sm font-semibold">{discount}% de Descuento</p>
      <div className="mt-3 flex items-center justify-center gap-2">
        <button onClick={copy} className="inline-flex items-center rounded-full bg-amber-900/10 px-3 py-1.5 text-xs font-semibold hover:bg-amber-900/15">
          Copiar código
        </button>
        <Link href="/tienda" className="inline-flex items-center rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-white">
          Usar ahora <ChevronRight />
        </Link>
      </div>
    </div>
  );
}

function SkeletonLine({ w = 'w-1/2', h = 'h-5' }: { w?: string; h?: string }) {
  return <div className={`${h} ${w} rounded bg-gray-200 animate-pulse`} />;
}
function SkeletonCard() {
  return <div className="card h-28 animate-pulse bg-gray-200" />;
}

/* ================== Helpers ================== */
function computeProfileCompletion(user: any, userProfile: any) {
  const fields = [
    Boolean(userProfile?.displayName || user?.displayName),
    Boolean(user?.email),
    Boolean(user?.photoURL || userProfile?.avatarUrl || userProfile?.avatar || userProfile?.avatarId),
    Boolean(userProfile?.phone || user?.phoneNumber),
    Boolean(userProfile?.address),
  ];
  const total = fields.length;
  const completed = fields.filter(Boolean).length;
  const percent = Math.round((completed / total) * 100);
  return { completed, total, percent };
}

/* ================== Página ================== */
export default function MyAccountPage() {
  const router = useRouter();
  const { user, userProfile, loading: userLoading } = useUserProfile();

  const [ownedPigs, setOwnedPigs] = useState<PigWithDetails[]>([]);
  const [activeCoupons, setActiveCoupons] = useState<Sale[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { favorites } = useFavorites();
  const { items: allProducts } = useProducts();
  const favoriteProducts = useMemo(
    () => allProducts.filter((p) => favorites.includes(p.id)).slice(0, 8),
    [allProducts, favorites]
  );

  const [isShareStoryModalOpen, setIsShareStoryModalOpen] = useState(false);

  // Redirección si no hay sesión
  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/login');
    }
  }, [user, userLoading, router]);

  // Cargar datos paralelamente
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setLoadingData(true);
      setErrorMsg(null);

      try {
        const pigsRef = collection(db, 'pigs');
        const pigsQuery = query(pigsRef, where('ownerId', '==', user.uid), orderBy('createdAt', 'desc'));

        const salesRef = collection(db, 'sales');
        const couponsQuery = query(
          salesRef,
          where('customerId', '==', user.uid),
          where('welcomeCoupon.status', '==', 'active')
        );

        const [pigsSnapshot, couponsSnapshot] = await Promise.all([getDocs(pigsQuery), getDocs(couponsQuery)]);

        const pigsData = pigsSnapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as any) })) as PigWithDetails[];
        const couponsData = couponsSnapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as any) })) as Sale[];

        setOwnedPigs(pigsData);
        setActiveCoupons(couponsData);
      } catch (err) {
        console.error('Error al cargar los datos de la cuenta:', err);
        setErrorMsg('No pudimos cargar toda tu información. Intenta nuevamente.');
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, [user]);

  // Loading
  if (userLoading || loadingData) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10">
        <header className="mb-8">
          <SkeletonLine w="w-1/3" h="h-7" />
          <div className="mt-2 flex gap-3">
            <SkeletonLine w="w-1/5" />
            <SkeletonLine w="w-24" />
          </div>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </main>
    );
  }

  // Si por alguna razón no hay user (ya debería haber redirigido)
  if (!user) return null;

  const lastLogin = (() => {
    const t = (user as any)?.metadata?.lastSignInTime;
    if (!t) return null;
    try {
      return new Date(t).toLocaleString('es-CR', { dateStyle: 'medium', timeStyle: 'short' });
    } catch {
      return t;
    }
  })();

  const completion = computeProfileCompletion(user, userProfile);

  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-10">
        {/* ===== Header SIN avatar: solo título + saludo y fecha ===== */}
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-extrabold text-brand-dark">Mi Cuenta</h1>
          <p className="mt-1 text-brand-text-muted">
            Hola, <span className="font-semibold text-brand-dark">
              {userProfile?.displayName || user.email}
            </span>
            {lastLogin && <> &middot; <span className="text-brand-text-muted">Último acceso: {lastLogin}</span></>}
          </p>
        </header>

        {/* Mensaje de error (si hubo fallo en Firestore) */}
        {errorMsg && (
          <div className="mb-8 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800" role="alert" aria-live="polite">
            <p className="text-sm">{errorMsg}</p>
          </div>
        )}

        {/* Acciones rápidas */}
        <section className="mb-6">
          <div className="flex flex-wrap gap-2">
            <Link href="/configuracion" className="btn-outline-pig text-sm px-4 py-2">
              Editar perfil
            </Link>
            <a
              href={`https://wa.me/50672752645?text=${encodeURIComponent('Hola, necesito ayuda con mi cuenta en Yo Tengo un Mini Pig 🐷')}&utm_source=my_account&utm_medium=whatsapp&utm_campaign=account_support`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pig text-sm px-4 py-2"
              title="Soporte por WhatsApp"
            >
              <HeartIcon />
              Soporte
            </a>
            <Link href="/tienda" className="btn-outline-pig text-sm px-4 py-2">
              Ir a tienda
            </Link>
          </div>
        </section>

        {/* Progreso del perfil */}
        <section className="mb-8">
          <div className="rounded-xl border border-brand-border bg-white/90 p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-brand-dark">Completa tu perfil</h2>
              <span className="text-sm text-brand-text-muted">{completion.percent}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-brand-pink-light/60">
              <div
                className="h-full rounded-full bg-brand-pink transition-all"
                style={{ width: `${completion.percent}%` }}
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 text-xs text-brand-text-muted">
              Completa tus datos (nombre, foto, teléfono, dirección) para una mejor experiencia.
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Columna principal */}
          <div className="md:col-span-2 space-y-8">
            {/* Mis expedientes (SIN badges) */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-brand-dark">Mis Expedientes</h2>
                {/** Puedes dejar o quitar este “Ver todos” sin afectar nada */}
                <Link href="/adopciones" className="text-sm text-brand-pink hover:underline underline-offset-4">
                  Ver todos
                </Link>
              </div>

              {ownedPigs.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {ownedPigs.map((pig) => (
                    <OwnedPigCard key={pig.id} pig={pig} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 rounded-lg bg-white/80 border border-brand-border">
                  <p className="font-semibold text-brand-dark">Aún no has adoptado.</p>
                  <Link href="/adopciones" className="mt-4 inline-block btn-pig !text-sm !py-2 !px-4">
                    Ver Cerditos
                  </Link>
                </div>
              )}
            </section>

            {/* Compartir historia */}
            {ownedPigs.length > 0 && (
              <section className="card text-center p-6 bg-gradient-to-tr from-pink-100 to-rose-100 border-pink-200">
                <h3 className="font-bold text-brand-dark">¿Feliz con tu nuevo amigo?</h3>
                <p className="text-sm text-brand-text-muted mt-1">
                  ¡Ayuda a otros a decidirse! Comparte una foto y tu experiencia.
                </p>
                <button
                  onClick={() => setIsShareStoryModalOpen(true)}
                  className="mt-4 btn-pig"
                >
                  ❤️ Compartir mi Historia
                </button>
              </section>
            )}

            {/* Favoritos */}
            <section>
              <h2 className="text-xl font-bold text-brand-dark mb-4">Mis Favoritos</h2>
              {favoriteProducts.length > 0 ? (
                <>
                  <div className="relative">
                    <div className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {favoriteProducts.map((p) => (
                        <div key={p.id} className="snap-start shrink-0 w-40">
                          <FavoriteProductCard product={p} />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3">
                    <Link href="/favoritos" className="text-sm text-brand-pink hover:underline underline-offset-4">
                      Ver todos mis favoritos
                    </Link>
                  </div>
                </>
              ) : (
                <p className="text-sm text-brand-text-muted">
                  No tienes productos en favoritos.{' '}
                  <Link href="/tienda" className="text-brand-pink underline underline-offset-4">Explorar tienda</Link>
                </p>
              )}
            </section>

            {/* Guías y recursos */}
            <section>
              <h2 className="text-xl font-bold text-brand-dark mb-4">Guías y recursos</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {/* TODO: reemplaza el href por tu PDF real cuando lo tengas */}
                <a
                  href="/docs/guia-cuidados-minipig.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card p-4 hover:shadow-md transition"
                >
                  <h3 className="font-semibold text-brand-dark">Guía de cuidados (PDF)</h3>
                  <p className="text-sm text-brand-text-muted mt-1">Alimentación, espacio, higiene y tips esenciales.</p>
                </a>
                <Link href="/faq" className="card p-4 hover:shadow-md transition">
                  <h3 className="font-semibold text-brand-dark">Preguntas frecuentes</h3>
                  <p className="text-sm text-brand-text-muted mt-1">Resuelve dudas comunes antes y después de adoptar.</p>
                </Link>
                <a
                  href={`https://wa.me/50672752645?text=${encodeURIComponent('Hola, ¿me comparten tips para el cuidado de mi mini pig? 🐷')}&utm_source=my_account&utm_medium=whatsapp&utm_campaign=care_tips`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card p-4 hover:shadow-md transition"
                >
                  <h3 className="font-semibold text-brand-dark">Tips por WhatsApp</h3>
                  <p className="text-sm text-brand-text-muted mt-1">Te enviamos recomendaciones personalizadas.</p>
                </a>
                <Link href="/blog" className="card p-4 hover:shadow-md transition">
                  <h3 className="font-semibold text-brand-dark">Aprende en el blog</h3>
                  <p className="text-sm text-brand-text-muted mt-1">Consejos de convivencia, salud y entrenamiento.</p>
                </Link>
              </div>
            </section>
          </div>

          {/* Aside */}
          <aside className="md:col-span-1 space-y-6">
            <section className="card p-4">
              <h3 className="text-lg font-semibold mb-3 text-brand-dark">Mi Perfil</h3>
              <p className="text-sm text-brand-text-muted">
                Administra tus datos, avatar y preferencias.
              </p>
              <Link href="/configuracion" className="mt-3 block w-full text-center btn-outline-pig !text-sm">
                Editar Perfil y Avatar
              </Link>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-3 text-brand-dark">Mis Cupones</h3>
              {activeCoupons.length > 0 ? (
                <div className="space-y-3">
                  {activeCoupons.map((sale) => (
                    <CouponDisplay key={sale.id as string} coupon={sale.welcomeCoupon} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-brand-text-muted">No tienes cupones activos.</p>
              )}
            </section>

            {/* Resumen (opcional) */}
            {ownedPigs.length > 0 && (
              <section className="card p-4">
                <h3 className="text-lg font-semibold mb-2 text-brand-dark">Resumen</h3>
                <ul className="text-sm text-brand-text-muted space-y-1">
                  <li>
                    Cerditos adoptados: <span className="font-semibold text-brand-dark">{ownedPigs.length}</span>
                  </li>
                  {/* Si quieres mostrar inversión aproximada (solo si pig.priceCRC existe en tu modelo) */}
                  {ownedPigs.every(p => typeof (p as any).priceCRC === 'number') && (
                    <li>
                      Inversión aprox.:{' '}
                      <span className="font-semibold text-brand-dark">
                        {formatCRC(ownedPigs.reduce((acc, p) => acc + ((p as any).priceCRC || 0), 0))}
                      </span>
                    </li>
                  )}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </main>

      {/* Modal para compartir historia */}
      <ShareStoryModal
        isOpen={isShareStoryModalOpen}
        onClose={() => setIsShareStoryModalOpen(false)}
        pigs={ownedPigs}
      />
    </>
  );
}
