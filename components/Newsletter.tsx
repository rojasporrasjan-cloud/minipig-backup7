// components/Newsletter.tsx
'use client';

import { useState } from 'react';

export default function Newsletter() {
  const [status, setStatus] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get('email') || '').trim();

    if (!email) {
      setStatus('Por favor escribe tu email.');
      return;
    }

    // Aquí podrías llamar a un endpoint /api/newsletter o Firestore
    setStatus(`¡Gracias! Te avisaremos a ${email} 🐷`);
    e.currentTarget.reset();
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="rounded-2xl border border-rose-200/60 bg-white/80 p-6 md:p-8">
        <h2 className="text-xl md:text-2xl font-bold text-rose-950">
          Suscríbete para consejos y ofertas para mini pigs
        </h2>
        <p className="mt-1 text-[#6B625B] text-sm">Te enviaremos guías, novedades y promociones. Sin spam.</p>

        <form onSubmit={onSubmit} className="mt-4 flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            name="email"
            required
            placeholder="tu@email.com"
            className="flex-1 rounded-md border border-rose-300 bg-white/90 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-rose-300"
          />
          <button
            type="submit"
            className="rounded-md bg-rose-900 text-white px-5 py-3 text-sm hover:bg-rose-800"
          >
            Quiero suscribirme
          </button>
        </form>

        {status && <p className="mt-3 text-sm text-rose-800">{status}</p>}
      </div>
    </section>
  );
}
