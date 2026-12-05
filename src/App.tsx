import { useEffect, useRef, useState } from 'react';
import {
  Clock,
  MapPin,
  MessageCircle,
  Sparkles,
  ChevronDown,
  Award,
} from 'lucide-react';
import { GelatoScene3D } from './components/GelatoScene3D';
import { MenuSection } from './components/MenuSection';
import { SHOP_INFO } from './data/menu';

const SCROLL_STAGES = [
  {
    step: '01',
    badge: 'Barquillo San Francisco',
    title: 'Barquillo Simple',
    price: '$1.500',
    description:
      'Una bola generosa de gelato artesanal sobre el clásico barquillo crujiente San Francisco. Textura cremosa y sabor real desde el primer bocado.',
  },
  {
    step: '02',
    badge: 'El favorito del local',
    title: 'Barquillo Doble',
    price: '$2.000',
    description:
      'Combina dos sabores a elección. El equilibrio perfecto entre frescura frutal y cremosidad tradicional por solo $500 más.',
  },
  {
    step: '03',
    badge: 'Experiencia completa',
    title: 'Barquillo Triple',
    price: '$3.500',
    description:
      'Tres bolas artesanales coronadas con barquillo crocante. Ideal para quienes quieren probar lo mejor de nuestra gelatería en un solo cono.',
  },
];

export default function App() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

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
    <div className="min-h-screen bg-[#0e0b09] text-[#f5ede1]">
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-[#d4a353]/15 bg-[#0e0b09]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <a href="#inicio" className="flex flex-col">
            <span className="font-display text-2xl font-bold tracking-wide text-[#f5ede1]">
              DONDE <span className="text-[#d4a353]">GALINDO</span>
            </span>
            <span className="text-[10px] uppercase tracking-[0.26em] text-[#a89882]">
              Gelatería & Restaurante
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-sm text-[#d9ccb9] md:flex">
            <a href="#gelateria-3d" className="transition-colors hover:text-[#d4a353]">
              Gelatería 3D
            </a>
            <a href="#carta" className="transition-colors hover:text-[#d4a353]">
              Carta Digital
            </a>
            <a href="#horarios" className="transition-colors hover:text-[#d4a353]">
              Horarios
            </a>
          </nav>

          <a
            href="#carta"
            className="inline-flex items-center gap-2 rounded-full bg-[#d4a353] px-4 py-2 text-xs font-bold text-[#0e0b09] transition-colors hover:bg-[#e5b869]"
          >
            Ver Carta
          </a>
        </div>
      </header>

      {/* Scroll-driven 3D Gelato Hero & Showcase */}
      <section
        id="inicio"
        ref={scrollContainerRef}
        className="relative h-[300vh]"
      >
        <div
          id="gelateria-3d"
          className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden pt-20 pb-8"
        >
          {/* Ambient radial glow */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_60%_45%,rgba(212,163,83,0.16),transparent_60%)]" />

          <div className="relative mx-auto grid h-full w-full max-w-6xl grid-cols-1 items-center gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            {/* Left Copy */}
            <div className="z-10 flex flex-col justify-center lg:col-span-6">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#d4a353]/35 bg-[#1a140f]/90 px-3.5 py-1.5 text-xs font-medium text-[#e5b869]">
                <Sparkles className="h-3.5 w-3.5" />
                {activeStage.badge}
              </div>

              <h1 className="mt-4 text-5xl font-semibold leading-[1.05] text-[#f5ede1] sm:text-6xl lg:text-7xl">
                {activeStage.title}
              </h1>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-display text-4xl font-bold text-[#d4a353] sm:text-5xl">
                  {activeStage.price}
                </span>
                <span className="text-xs uppercase tracking-[0.2em] text-[#a89882]">
                  {SHOP_INFO.coneBrand}
                </span>
              </div>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#c7b9a6] sm:text-base">
                {activeStage.description}
              </p>

              {/* Progress steps */}
              <div className="mt-7 flex items-center gap-3">
                {SCROLL_STAGES.map((stage, idx) => (
                  <div key={stage.step} className="flex items-center gap-2">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === activeStageIndex
                          ? 'w-10 bg-[#d4a353]'
                          : idx < activeStageIndex
                          ? 'w-5 bg-[#d4a353]/60'
                          : 'w-5 bg-[#3a2d21]'
                      }`}
                    />
                  </div>
                ))}
                <span className="ml-2 text-xs text-[#a89882]">
                  Paso {activeStage.step} / 03 · Desliza para armar el cono
                </span>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="#carta"
                  className="inline-flex items-center gap-2 rounded-full bg-[#d4a353] px-6 py-3 text-sm font-bold text-[#0e0b09] transition-colors hover:bg-[#e5b869]"
                >
                  Explorar Carta Completa
                </a>
                <a
                  href="#horarios"
                  className="inline-flex items-center gap-2 rounded-full border border-[#d4a353]/35 bg-[#17120e] px-5 py-3 text-sm font-medium text-[#f5ede1] transition-colors hover:border-[#d4a353]"
                >
                  <Clock className="h-4 w-4 text-[#d4a353]" />
                  Horarios
                </a>
              </div>
            </div>

            {/* Right 3D Canvas */}
            <div className="relative h-[44vh] w-full lg:col-span-6 lg:h-[78vh]">
              <GelatoScene3D scrollProgress={scrollProgress} />
            </div>
          </div>

          {/* Scroll hint */}
          <div className="pointer-events-none flex items-center justify-center gap-2 text-xs text-[#a89882]">
            <ChevronDown className="h-4 w-4 animate-bounce text-[#d4a353]" />
            <span>Haz scroll para ver Simple → Doble → Triple en 3D</span>
          </div>
        </div>
      </section>

      {/* Quality Strip */}
      <section className="border-t border-[#d4a353]/15 bg-[#140f0c] py-10 px-4">
        <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-3">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#d4a353]/15 text-[#d4a353]">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#f5ede1]">
                Barquillos San Francisco
              </h3>
              <p className="text-xs text-[#a89882]">
                Crujientes, frescos y de la mejor calidad en cada porción.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#d4a353]/15 text-[#d4a353]">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#f5ede1]">
                {SHOP_INFO.hoursWeekday}
              </h3>
              <p className="text-xs text-[#a89882]">
                Atención en la semana · {SHOP_INFO.closedDay}.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#d4a353]/15 text-[#d4a353]">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#f5ede1]">
                Pedido Directo
              </h3>
              <p className="text-xs text-[#a89882]">
                Elige desde la carta digital y envía tu pedido por WhatsApp en segundos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Digital Menu */}
      <MenuSection />

      {/* Horarios & Visítanos */}
      <section
        id="horarios"
        className="border-t border-[#d4a353]/20 bg-[#140f0c] py-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-4xl rounded-3xl border border-[#d4a353]/25 bg-[#19130e] p-8 sm:p-12">
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#d4a353]">
                Te Esperamos
              </p>
              <h2 className="mt-2 text-4xl font-semibold text-[#f5ede1]">
                Visítanos en Donde Galindo
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#c7b9a6]">
                Un espacio cálido y familiar para disfrutar un buen gelato artesanal en
                Barquillo San Francisco o compartir nuestra cocina chilena.
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-[#d4a353]/15 bg-[#110d0a] p-6">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 text-[#d4a353]" />
                <div>
                  <p className="text-sm font-semibold text-[#f5ede1]">
                    Horario de Atención
                  </p>
                  <p className="text-sm text-[#c7b9a6]">
                    Lunes, Miércoles a Domingo: {SHOP_INFO.hoursWeekday}
                  </p>
                  <p className="mt-1 inline-block rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-medium text-red-300">
                    Martes: Día cerrado
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-[#d4a353]/10 pt-4">
                <MapPin className="mt-0.5 h-5 w-5 text-[#d4a353]" />
                <div>
                  <p className="text-sm font-semibold text-[#f5ede1]">Ubicación</p>
                  <p className="text-sm text-[#c7b9a6]">
                    Donde Galindo · Gelatería & Restaurante
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#d4a353]/15 bg-[#0b0907] py-8 px-4 text-center text-xs text-[#8c7d6b]">
        <p className="font-display text-lg font-semibold text-[#d4a353]">
          DONDE GALINDO
        </p>
        <p className="mt-1">
          Gelatería Artesanal & Restaurante · {SHOP_INFO.hoursWeekday} ·{' '}
          {SHOP_INFO.closedDay}
        </p>
      </footer>
    </div>
  );
}
