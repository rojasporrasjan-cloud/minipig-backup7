// app/page.tsx
import Hero from '@/components/home/Hero';
import ValueProps from '@/components/home/ValueProps';
import PigOfTheMonth from '@/components/home/PigOfTheMonth';
import FeaturedPigs from '@/components/home/FeaturedPigs';
import AdoptionSteps from '@/components/home/AdoptionSteps';
import Testimonials from '@/components/home/Testimonials';
import BlogPreview from '@/components/home/BlogPreview';
import FAQ from '@/components/home/FAQ';
import Newsletter from '@/components/Newsletter';
import Link from 'next/link';
import Script from 'next/script';

/* ================== Config ================== */
const WHATSAPP_NUMBER = "50672752645";

function waUrl(message: string, utm: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}&${utm}`;
}

/* ================== Iconos inline (ligeros) ================== */
const HeartIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12.1 21.35l-.1.1-.11-.1C7.14 17.24 4 14.39 4 11.28 4 9 5.79 7.2 8.05 7.2c1.22 0 2.4.56 3.15 1.44a4.23 4.23 0 013.15-1.44C18.21 7.2 20 9 20 11.28c0 3.11-3.14 5.96-7.9 10.07z"/>
  </svg>
);

const StarIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 .587l3.668 7.431 8.2 1.193-5.934 5.786 1.401 8.168L12 18.896l-7.335 3.869 1.401-8.168L.132 9.211l8.2-1.193L12 .587z"/>
  </svg>
);

const ShieldIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 2l7 4v6c0 5-3.5 9.74-7 10-3.5-.26-7-5-7-10V6l7-4z"/>
  </svg>
);

const PawIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 13c-2.5 0-5 2-5 4.5S9.5 22 12 22s5-2 5-4.5S14.5 13 12 13zm-5.5-1C8.43 12 10 10.43 10 8.5S8.43 5 6.5 5 3 6.57 3 8.5 4.57 12 6.5 12zm11 0C19.43 12 21 10.43 21 8.5S19.43 5 17.5 5 14 6.57 14 8.5s1.57 3.5 3.5 3.5zM9.5 4C10.33 4 11 3.33 11 2.5S10.33 1 9.5 1 8 1.67 8 2.5 8.67 4 9.5 4zm5 0C15.33 4 16 3.33 16 2.5S15.33 1 14.5 1 13 1.67 13 2.5 13.67 4 14.5 4z"/>
  </svg>
);

/* WhatsApp oficial (círculo verde + glifo blanco) */
const WhatsAppIconOriginal = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="12" fill="#25D366" />
    <path
      fill="#FFFFFF"
      d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.1-.472-.149-.672.149-.198.297-.767.966-.94 1.165-.174.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.447-.52.149-.174.198-.297.298-.496.1-.198.05-.372-.025-.521-.075-.149-.672-1.611-.921-2.205-.243-.58-.487-.502-.672-.512l-.573-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.626.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.29.173-1.413-.074-.123-.272-.198-.57-.347z"
    />
  </svg>
);

/* ================== Pequeños componentes inline ================== */

/** Tira de stats inmediatamente bajo el Hero (confianza y contexto) */
function StatsStrip() {
  return (
    <section className="mx-auto max-w-6xl px-4">
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-brand-border bg-white/80 px-4 py-3">
          <PawIcon className="h-6 w-6 text-brand-pink" />
          <div>
            <p className="text-sm font-semibold text-brand-dark">+120 adopciones felices</p>
            <p className="text-xs text-brand-text-muted">Familias en Costa Rica</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-brand-border bg-white/80 px-4 py-3">
          <ShieldIcon className="h-6 w-6 text-brand-pink" />
          <div>
            <p className="text-sm font-semibold text-brand-dark">Entrega responsable</p>
            <p className="text-xs text-brand-text-muted">Acompañamiento y guía inicial</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-brand-border bg-white/80 px-4 py-3">
          <StarIcon className="h-6 w-6 text-brand-pink" />
          <div>
            <p className="text-sm font-semibold text-brand-dark">Valoración 4.9/5</p>
            <p className="text-xs text-brand-text-muted">Clientes verificados</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Barrita de confianza (badges) antes del CTA final */
function AssuranceBar() {
  return (
    <section className="mx-auto max-w-6xl px-4 mt-12">
      <ul className="flex flex-wrap items-center justify-center gap-3 text-xs">
        <li className="rounded-full border border-brand-border bg-white/80 px-3 py-1 text-brand-dark">
          🐷 Mini pigs criados con amor
        </li>
        <li className="rounded-full border border-brand-border bg-white/80 px-3 py-1 text-brand-dark">
          📦 Entrega responsable
        </li>
        <li className="rounded-full border border-brand-border bg-white/80 px-3 py-1 text-brand-dark">
          📱 Soporte por WhatsApp
        </li>
        <li className="rounded-full border border-brand-border bg-white/80 px-3 py-1 text-brand-dark">
          🔒 Compromiso ético
        </li>
      </ul>
    </section>
  );
}

/** CTA final con degradé suave y botón WhatsApp oficial */
function FinalCTA() {
  const msg = "Hola 👋, quiero información para adoptar un mini pig 🐷.";
  const href = waUrl(msg, "utm_source=homepage&utm_medium=cta_final&utm_campaign=home_whatsapp");

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="relative overflow-hidden rounded-2xl border border-brand-border bg-gradient-to-r from-rose-100 to-pink-100 p-8 md:p-10 text-center">
        {/* decoraciones sutiles */}
        <div className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-brand-pink-light blur-2xl opacity-60" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-brand-pink-light blur-2xl opacity-60" />

        <h2 className="text-2xl md:text-3xl font-bold text-brand-dark flex items-center justify-center gap-2">
          ¿Listo para conocer a tu mini pig?
          <HeartIcon className="h-6 w-6 text-brand-pink" />
        </h2>
        <p className="mt-2 text-brand-text-muted max-w-xl mx-auto">
          Escríbenos por WhatsApp sin compromiso y te guiaremos en cada paso para encontrar a tu compañero ideal.
        </p>

        <div className="mt-6 flex items-center justify-center">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-green-600 px-5 py-2.5 text-white text-sm font-semibold shadow-sm transition hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
            aria-label="Hablar por WhatsApp"
            title="Hablar por WhatsApp"
          >
            <WhatsAppIconOriginal className="h-5 w-5" />
            Hablar por WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}

/* ================== Página ================== */
export default function HomePage() {
  return (
    <>
      {/* SEO básico JSON-LD (Organization) */}
      <Script id="org-jsonld" type="application/ld+json" strategy="afterInteractive">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "Yo Tengo un Mini Pig Costa Rica",
          "url": process.env.NEXT_PUBLIC_SITE_URL || "https://example.com",
          "sameAs": [
            // TODO: agrega Instagram/Facebook cuando estén listos
          ],
        })}
      </Script>

      <Hero />
      <StatsStrip />
      <PigOfTheMonth />
      <ValueProps />
      <FeaturedPigs />
      <AdoptionSteps />
      <Testimonials />
      <BlogPreview />
      <FAQ />
      <Newsletter />

      <AssuranceBar />
      <FinalCTA />
    </>
  );
}
