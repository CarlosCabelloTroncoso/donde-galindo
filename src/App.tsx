import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import {
  FLAVOR_PRESETS,
  GelatoScene3D,
  type FlavorPreset,
} from './components/GelatoScene3D';
import { MenuSection } from './components/MenuSection';
import { DondeEstamosSection } from './components/DondeEstamosSection';
import { SiguenosSection } from './components/SiguenosSection';
import { SHOP_INFO } from './data/menu';

const SCROLL_STAGES = [
  {
    step: '01',
    label: 'Barquillo Simple',
    price: '$1.500',
    description:
      'Una bola artesanal servida en crujiente Barquillo San Francisco de la mejor calidad.',
  },
  {
    step: '02',
    label: 'Barquillo Doble',
    price: '$2.000',
    description:
      'Dos sabores a elección con el equilibrio perfecto entre fruta fresca y cremosidad.',
  },
  {
    step: '03',
    label: 'Barquillo Triple',
    price: '$3.500',
    description:
      'Tres bolas generosas coronadas con salsa artesanal y barquillo crocante.',
  },
];

export default function App() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeFlavor, setActiveFlavor] = useState<FlavorPreset>(FLAVOR_PRESETS[0]);

  useEffect(() => {
    const handleScroll = () => {
      const el = scrollContainerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = el.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) return;
      const scrolled = Math.min(Math.max(-rect.top, 0), totalScrollable);
      setScrollProgress(scrolled / totalScrollable);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const activeStageIndex =
    scrollProgress < 0.34 ? 0 : scrollProgress < 0.68 ? 1 : 2;
  const activeStage = SCROLL_STAGES[activeStageIndex];

  return (
    <div className="min-h-screen bg-white text-[#1B365D]">
      {/* Clean Mediterranean Navbar (Il Maestrale style) */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-[#E5EBF2] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a href="#inicio" className="flex flex-col">
            <span className="font-display text-2xl font-bold tracking-wide text-[#1B365D]">
              Donde Galindo
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#C88A3B]">
              Gelatería & Restaurante
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-xs font-bold uppercase tracking-[0.16em] text-[#5A6B82] md:flex">
            <a href="#inicio" className="transition-colors hover:text-[#1B365D]">
              Inicio
            </a>
            <a href="#historia" className="transition-colors hover:text-[#1B365D]">
              Historia
            </a>
            <a href="#carta" className="transition-colors hover:text-[#1B365D]">
              Gelatos & Carta
            </a>
            <a
              href="#donde-estamos"
              className="transition-colors hover:text-[#1B365D]"
            >
              Dónde Estamos
            </a>
            <a href="#siguenos" className="transition-colors hover:text-[#1B365D]">
              Síguenos
            </a>
          </nav>
        </div>
      </header>

      {/* Inicio: Hero + Scroll-driven 3D Gelato */}
      <section
        id="inicio"
        ref={scrollContainerRef}
        className="relative h-[280vh] bg-gradient-to-b from-[#F5F8FB] via-white to-white"
      >
        <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden pt-24 pb-6">
          <div className="relative mx-auto grid h-full w-full max-w-6xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            {/* Left Copy */}
            <div className="z-10 flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#C88A3B]">
                Gelatería Artesanal · {SHOP_INFO.coneBrand}
              </p>

              <h1 className="mt-3 font-display text-5xl font-semibold leading-[1.05] text-[#1B365D] sm:text-6xl lg:text-7xl">
                {activeStage.label}
              </h1>

              <div className="mt-3 flex items-baseline gap-4">
                <span className="font-display text-4xl font-bold text-[#C88A3B] sm:text-5xl">
                  {activeStage.price}
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7D8DA3]">
                  Paso {activeStage.step} / 03
                </span>
              </div>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#5A6B82]">
                {activeStage.description}
              </p>

              {/* Flavor Selector */}
              <div className="mt-6">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#7D8DA3]">
                  Prueba combinaciones en 3D
                </p>
                <div className="flex flex-wrap gap-2">
                  {FLAVOR_PRESETS.map((preset) => {
                    const selected = preset.id === activeFlavor.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => setActiveFlavor(preset)}
                        className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                          selected
                            ? 'border-[#1B365D] bg-[#1B365D] text-white'
                            : 'border-[#DCE4EE] bg-white text-[#5A6B82] hover:border-[#1B365D]'
                        }`}
                      >
                        <span className="flex -space-x-1">
                          {preset.scoops.map((hex, i) => (
                            <span
                              key={i}
                              className="h-2.5 w-2.5 rounded-full border border-white"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                        <span>{preset.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scroll indicator */}
              <div className="mt-7 flex items-center gap-2.5">
                {SCROLL_STAGES.map((stage, idx) => (
                  <div
                    key={stage.step}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeStageIndex
                        ? 'w-10 bg-[#1B365D]'
                        : idx < activeStageIndex
                        ? 'w-4 bg-[#1B365D]/40'
                        : 'w-4 bg-[#DCE4EE]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Right 3D Canvas */}
            <div className="relative flex h-[44vh] items-center justify-center lg:col-span-6 lg:h-[74vh]">
              <div className="relative h-full w-full max-w-md rounded-3xl border border-[#E5EBF2] bg-gradient-to-b from-[#F0F5FA] to-white shadow-sm">
                <GelatoScene3D
                  scrollProgress={scrollProgress}
                  flavorPreset={activeFlavor}
                />
              </div>
            </div>
          </div>

          <div className="pointer-events-none flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#7D8DA3]">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#C88A3B]" />
            <span>Desliza para ver Simple · Doble · Triple</span>
          </div>
        </div>
      </section>

      {/* Historia */}
      <section
        id="historia"
        className="border-t border-[#E5EBF2] bg-[#F5F8FB] py-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#C88A3B]">
            Nuestra Historia
          </p>
          <h2 className="mt-2 font-display text-4xl font-semibold text-[#1B365D] sm:text-5xl">
            Tradición artesanal en cada barquillo
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#5A6B82]">
            En <strong>{SHOP_INFO.name}</strong> combinamos la pasión por la gelatería
            artesanal —siempre servida en crujientes{' '}
            <strong>{SHOP_INFO.coneBrand}</strong>— con el sabor generoso de nuestra
            cocina chilena preparada al momento.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#DCE4EE] bg-white p-6">
              <p className="font-display text-3xl font-bold text-[#C88A3B]">$1.500</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-[#1B365D]">
                Barquillo Simple
              </p>
            </div>
            <div className="rounded-2xl border border-[#DCE4EE] bg-white p-6">
              <p className="font-display text-3xl font-bold text-[#C88A3B]">$2.000</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-[#1B365D]">
                Barquillo Doble
              </p>
            </div>
            <div className="rounded-2xl border border-[#DCE4EE] bg-white p-6">
              <p className="font-display text-3xl font-bold text-[#C88A3B]">$3.500</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-[#1B365D]">
                Barquillo Triple
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Gelatos & Carta */}
      <MenuSection />

      {/* Dónde Estamos */}
      <DondeEstamosSection />

      {/* Síguenos en */}
      <SiguenosSection />

      {/* Footer */}
      <footer className="bg-[#1B365D] py-10 px-4 text-center text-white">
        <p className="font-display text-2xl font-bold tracking-wide">
          {SHOP_INFO.name}
        </p>
        <p className="mt-2 text-xs uppercase tracking-[0.22em] text-[#B8C7DC]">
          Gelatería Artesanal & Restaurante · {SHOP_INFO.hoursWeekday} ·{' '}
          {SHOP_INFO.closedDay}
        </p>
      </footer>
    </div>
  );
}
