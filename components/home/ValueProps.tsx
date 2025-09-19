export default function ValueProps() {
  const items = [
    { icon: '🩺', title: 'Salud primero', desc: 'Controles veterinarios, desparasitación y guía de vacunas.' },
    { icon: '🤝', title: 'Acompañamiento', desc: 'Te asesoramos en alimentación, espacio y socialización.' },
    { icon: '🏆', title: 'Selección ética', desc: 'Bienestar animal y crianza responsable.' },
    { icon: '🎓', title: 'Educación', desc: 'Guías de entrenamiento y comportamiento.' },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((it) => (
          <div key={it.title} className="rounded-xl border border-rose-200/60 bg-white/80 p-5 shadow-sm transition-transform hover:-translate-y-1">
            <div className="text-3xl">{it.icon}</div>
            <h3 className="mt-3 text-base font-semibold text-rose-950">{it.title}</h3>
            <p className="mt-1 text-sm text-[#6B625B]">{it.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}