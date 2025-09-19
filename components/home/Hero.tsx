// components/home/Hero.tsx
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { buildWhatsAppLink, trackWhatsAppClick } from '@/lib/whatsapp';

/** WhatsApp oficial (círculo verde + glifo blanco) */
const WhatsAppIconOriginal = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="12" fill="#25D366" />
    <path
      fill="#FFFFFF"
      d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.1-.472-.149-.672.149-.198.297-.767.966-.94 1.165-.174.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.447-.52.149-.174.198-.297.298-.496.1-.198.05-.372-.025-.521-.075-.149-.672-1.611-.921-2.205-.243-.58-.487-.502-.672-.512l-.573-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.626.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.29.173-1.413-.074-.123-.272-.198-.57-.347z"
    />
  </svg>
);

export default function Hero() {
  const waLink = buildWhatsAppLink({ context: 'home-hero' });

  return (
    <section className="relative isolate overflow-hidden">
      {/* Fondo: degradé Mini Pig con toque crema/rosa */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-pink-light via-white to-brand-background" />

      <div className="mx-auto max-w-6xl px-4 py-16 lg:py-24 grid lg:grid-cols-2 gap-10 items-center">
        {/* Texto */}
        <div className="animate-fade-in-up">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-brand-dark">
            Tu <span className="text-brand-pink">Mini Pig</span> ideal en Costa Rica
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-brand-text-muted">
            Mini pigs criados con amor, socializados y listos para integrarse a tu familia.
            Acompañamiento en alimentación, salud y entrenamiento.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/adopciones"
              className="btn-pig px-5 py-3 text-sm"
              aria-label="Ver cerditos disponibles"
              title="Ver cerditos disponibles"
            >
              Ver cerditos disponibles
            </Link>

            <a
              href={waLink}
              onClick={() => trackWhatsAppClick('home-hero')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-pig px-5 py-3 text-sm"
              aria-label="Hablar por WhatsApp"
              title="Hablar por WhatsApp"
            >
              <WhatsAppIconOriginal className="h-5 w-5" />
              Hablar por WhatsApp
            </a>
          </div>

          {/* Trust badges */}
          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-brand-text-muted">
            <div className="inline-flex items-center gap-2"><span>✅</span> Garantía de salud</div>
            <div className="inline-flex items-center gap-2"><span>🏡</span> Asesoría post-adopción</div>
            <div className="inline-flex items-center gap-2"><span>📄</span> Guía de cuidados</div>
          </div>
        </div>

        {/* Imagen */}
        <div className="relative animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="relative mx-auto w-full max-w-[520px] aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl ring-1 ring-brand-border bg-white">
            <Image
              src="/hero-pig.webp"
              alt="Mini pig adorable listo para adopción"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 520px"
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
          {/* Blobs decorativos sutiles */}
          <div className="pointer-events-none absolute -z-10 -top-6 -left-6 h-40 w-40 rounded-full bg-brand-pink-light/60 blur-3xl" />
          <div className="pointer-events-none absolute -z-10 -bottom-6 -right-6 h-40 w-40 rounded-full bg-brand-pink-light/60 blur-3xl" />
        </div>
      </div>
    </section>
  );
}
