import { useEffect, useRef, useState } from 'react';
import { Clock, MapPin, ArrowDown } from 'lucide-react';
import {
  FLAVOR_PRESETS,
  GelatoScene3D,
  type FlavorPreset,
} from './components/GelatoScene3D';
import { MenuSection } from './components/MenuSection';
import { SHOP_INFO } from './data/menu';

const SCROLL_STAGES = [
  {
    step: '01',
    label: 'Barquillo Simple',
    price: '$1.500',
    description:
      'Una bola artesanal servida en Barquillo San Francisco recién horneado.',
  },
  {
    step: '02',
    label: 'Barquillo Doble',
    price: '$2.000',
    description:
      'Dos sabores a elección con el equilibrio perfecto entre fruta y crema.',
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
    <div className="min-h-screen bg-[#0b0806] text-[#f5ede1]">
      {/* Minimal Editorial Navbar */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-[#d4a353]/15 bg-[#0b0806]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a href="#inicio" className="font-display text-2xl font-semibold tracking-wider text-[#f5ede1]">
            DONDE <span className="italic text-[#d4a353]">GALINDO</span>
          </a>

          <nav className="hidden items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#b8a995] md:flex">
            <a href="#inicio" className="transition-colors hover:text-[#d4a353]">
              Gelatería 3D
            </a>
            <a href="#carta" className="transition-colors hover:text-[#d4a353]">
              La Carta
            </a>
            <a href="#horarios" className="transition-colors hover:text-[#d4a353]">
              Horarios
            </a>
          </nav>

          <a
            href="#carta"
            className="border border-[#d4a353]/60 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4a353] transition-colors hover:bg-[#d4a353] hover:text-[#0b0806]"
          >
            Pedir
          </a>
        </div>
      </header>

      {/* Editorial 3D Scroll Showcase */}
      <section id="inicio" ref={scrollContainerRef} className="relative h-[300vh]">
        <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden pt-20 pb-6">
          {/* Warm studio vignette */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_62%_48%,rgba(212,163,83,0.14),transparent_58%)]" />

          <div className="relative mx-auto grid h-full w-full max-w-6xl grid-cols-1 items-center gap-4 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            {/* Editorial Copy Column */}
            <div className="z-10 flex flex-col justify-center lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#d4a353]">
                Gelatería Artesanal · {SHOP_INFO.coneBrand}
              </p>

              <h1 className="mt-3 font-display text-6xl font-semibold leading-[0.95] text-[#f5ede1] sm:text-7xl lg:text-[5.25rem]">
                {activeStage.label}
              </h1>

              <div className="mt-4 flex items-baseline gap-4">
                <span className="font-display text-5xl font-bold italic text-[#d4a353]">
                  {activeStage.price}
                </span>
                <span className="text-xs uppercase tracking-[0.22em] text-[#8c7d6b]">
                  Paso {activeStage.step} de 03
                </span>
              </div>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#b8a995]">
                {activeStage.description}
              </p>

              {/* Interactive Flavor Switcher for the 3D Cone */}
              <div className="mt-7">
                <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8c7d6b]">
                  Prueba combinaciones en 3D
                </p>
                <div className="flex flex-wrap gap-2">
                  {FLAVOR_PRESETS.map((preset) => {
                    const selected = preset.id === activeFlavor.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => setActiveFlavor(preset)}
                        className={`flex items-center gap-2 border px-3 py-1.5 text-xs transition-all ${
                          selected
                            ? 'border-[#d4a353] bg-[#d4a353]/15 text-[#f5ede1]'
                            : 'border-[#d4a353]/20 text-[#9e8f7c] hover:border-[#d4a353]/50'
                        }`}
                      >
                        <span className="flex -space-x-1">
                          {preset.scoops.map((hex, i) => (
                            <span
                              key={i}
                              className="h-2.5 w-2.5 rounded-full border border-[#0b0806]"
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

              {/* Minimal Progress Bar */}
              <div className="mt-8 flex items-center gap-3">
                {SCROLL_STAGES.map((stage, idx) => (
                  <div
                    key={stage.step}
                    className={`h-[2px] transition-all duration-300 ${
                      idx === activeStageIndex
                        ? 'w-12 bg-[#d4a353]'
                        : idx < activeStageIndex
                        ? 'w-6 bg-[#d4a353]/50'
                        : 'w-6 bg-[#2c2219]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* 3D Canvas Column */}
            <div className="relative h-[42vh] w-full lg:col-span-6 lg:h-[80vh]">
              <GelatoScene3D
                scrollProgress={scrollProgress}
                flavorPreset={activeFlavor}
              />
            </div>
          </div>

          <div className="pointer-events-none flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#8c7d6b]">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#d4a353]" />
            <span>Desliza para armar el barquillo</span>
          </div>
        </div>
      </section>

      {/* Editorial Menu */}
      <MenuSection />

      {/* Horarios & Casa */}
      <section
        id="horarios"
        className="border-t border-[#d4a353]/20 bg-[#100c09] py-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#d4a353]">
              Nuestra Casa
            </p>
            <h2 className="mt-2 font-display text-5xl font-semibold italic text-[#f5ede1]">
              Bienvenidos a Donde Galindo
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#b8a995]">
              Gelatería artesanal con {SHOP_INFO.coneBrand} y cocina chilena
              preparada al momento. Un lugar pensado para disfrutar sin apuro.
            </p>
          </div>

          <div className="space-y-6 border-l border-[#d4a353]/25 pl-6 sm:pl-8">
            <div className="flex items-start gap-3.5">
              <Clock className="mt-1 h-4 w-4 text-[#d4a353]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d4a353]">
                  Horarios
                </p>
                <p className="mt-1 font-display text-2xl text-[#f5ede1]">
                  {SHOP_INFO.hoursWeekday}
                </p>
                <p className="mt-1 text-xs text-[#9e8f7c]">
                  Lunes, Miércoles a Domingo ·{' '}
                  <span className="text-red-300">{SHOP_INFO.closedDay}</span>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <MapPin className="mt-1 h-4 w-4 text-[#d4a353]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d4a353]">
                  Heladería & Restaurante
                </p>
                <p className="mt-1 text-sm text-[#c7b9a6]">
                  {SHOP_INFO.name} · Simple $1.500 · Doble $2.000 · Triple $3.500
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#d4a353]/15 bg-[#080604] py-8 px-4 text-center">
        <p className="font-display text-xl font-semibold tracking-wider text-[#d4a353]">
          DONDE GALINDO
        </p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.24em] text-[#7c6d5c]">
          Gelatería & Restaurante · {SHOP_INFO.hoursWeekday} · {SHOP_INFO.closedDay}
        </p>
      </footer>
    </div>
  );
}
