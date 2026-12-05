import { useEffect, useRef, useState } from 'react';
import {
  Clock,
  MapPin,
  Gift,
  Sparkles,
  MessageCircle,
  ArrowDown,
} from 'lucide-react';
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
      'Una bola artesanal servida en crujiente Barquillo San Francisco recién horneado.',
  },
  {
    step: '02',
    label: 'Barquillo Doble',
    price: '$2.000',
    description:
      'Dos sabores a elección con el equilibrio perfecto entre fruta fresca y crema.',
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

  const openWhatsAppInquiry = (topic: string) => {
    const text = `Hola ${SHOP_INFO.name}! Quisiera consultar por ${topic}.`;
    window.open(
      `https://wa.me/${SHOP_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2C221E]">
      {/* Boutique Navbar (Marietta-inspired luminous header) */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-[#E6DACB] bg-[#FAF6F0]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a href="#inicio" className="flex flex-col">
            <span className="font-display text-2xl font-semibold tracking-[0.14em] text-[#2C221E]">
              DONDE GALINDO
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.34em] text-[#6E7F6B]">
              Gelatería & Restaurante
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6F6259] md:flex">
            <a href="#historia" className="transition-colors hover:text-[#2C221E]">
              Historia
            </a>
            <a href="#gelateria" className="transition-colors hover:text-[#2C221E]">
              Heladería 3D
            </a>
            <a href="#carta" className="transition-colors hover:text-[#2C221E]">
              La Carta
            </a>
            <a href="#eventos" className="transition-colors hover:text-[#2C221E]">
              Eventos
            </a>
            <a href="#contacto" className="transition-colors hover:text-[#2C221E]">
              Contacto
            </a>
          </nav>

          <a
            href="#carta"
            className="rounded-full bg-[#2C221E] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FAF6F0] transition-colors hover:bg-[#B58952]"
          >
            Ver Carta
          </a>
        </div>
      </header>

      {/* Hero + Scroll-driven 3D Gelato in Boutique Arch */}
      <section
        id="inicio"
        ref={scrollContainerRef}
        className="relative h-[280vh]"
      >
        <div
          id="gelateria"
          className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden pt-24 pb-6"
        >
          {/* Soft botanical/cream radial glow */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_68%_48%,rgba(216,162,158,0.18),transparent_55%)]" />

          <div className="relative mx-auto grid h-full w-full max-w-6xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            {/* Left Boutique Copy */}
            <div className="z-10 flex flex-col justify-center lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#6E7F6B]">
                Gelatería Artesanal · {SHOP_INFO.coneBrand}
              </p>

              <h1 className="mt-3 font-display text-5xl font-medium leading-[1.02] text-[#2C221E] sm:text-6xl lg:text-7xl">
                {activeStage.label}
              </h1>

              <div className="mt-3 flex items-baseline gap-4">
                <span className="font-display text-4xl font-semibold italic text-[#B58952] sm:text-5xl">
                  {activeStage.price}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#8C7B6E]">
                  Paso {activeStage.step} / 03
                </span>
              </div>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#6F6259]">
                {activeStage.description}
              </p>

              {/* Flavor Selector */}
              <div className="mt-6">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8C7B6E]">
                  Combina sabores en 3D
                </p>
                <div className="flex flex-wrap gap-2">
                  {FLAVOR_PRESETS.map((preset) => {
                    const selected = preset.id === activeFlavor.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => setActiveFlavor(preset)}
                        className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition-all ${
                          selected
                            ? 'border-[#2C221E] bg-[#2C221E] text-[#FAF6F0]'
                            : 'border-[#DFD2C2] bg-white/80 text-[#6F6259] hover:border-[#B58952]'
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

              {/* Scroll progress dots */}
              <div className="mt-7 flex items-center gap-2.5">
                {SCROLL_STAGES.map((stage, idx) => (
                  <div
                    key={stage.step}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeStageIndex
                        ? 'w-10 bg-[#B58952]'
                        : idx < activeStageIndex
                        ? 'w-4 bg-[#B58952]/50'
                        : 'w-4 bg-[#E2D6C8]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Right Arched Boutique Frame with 3D Cone */}
            <div className="relative flex h-[44vh] items-center justify-center lg:col-span-6 lg:h-[74vh]">
              <div className="relative h-full w-full max-w-md rounded-t-[14rem] rounded-b-[2rem] border border-[#E2D4C3] bg-gradient-to-b from-[#F4ECE1] via-[#FAF6F0] to-[#F1E6D8] shadow-inner">
                <GelatoScene3D
                  scrollProgress={scrollProgress}
                  flavorPreset={activeFlavor}
                />
              </div>
            </div>
          </div>

          <div className="pointer-events-none flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#8C7B6E]">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#B58952]" />
            <span>Desliza para ver Simple · Doble · Triple</span>
          </div>
        </div>
      </section>

      {/* Nuestra Historia (Marietta-style boutique storytelling) */}
      <section
        id="historia"
        className="border-t border-[#E6DACB] bg-[#F3ECE2] py-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div className="rounded-t-[10rem] rounded-b-3xl border border-[#DFD2C2] bg-[#FAF6F0] p-10 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#6E7F6B]">
                Tradición & Calidad
              </p>
              <p className="mt-4 font-display text-4xl italic leading-snug text-[#2C221E]">
                “El sabor de lo artesanal, servido con cariño en cada barquillo y en
                cada plato.”
              </p>
              <div className="mx-auto my-6 h-px w-16 bg-[#B58952]" />
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#B58952]">
                {SHOP_INFO.coneBrand} · Simple $1.500 · Doble $2.000 · Triple $3.500
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#6E7F6B]">
                Quiénes Somos
              </p>
              <h2 className="mt-3 font-display text-5xl font-medium italic text-[#2C221E]">
                Bienvenidos a Donde Galindo
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-[#6F6259]">
                En <strong>Donde Galindo</strong> combinamos lo mejor de una gelatería
                artesanal —siempre en crujientes <strong>{SHOP_INFO.coneBrand}</strong>—
                con el sabor generoso de la cocina chilena: empanadas, sándwiches,
                chorrillanas, ceviches y jugos naturales.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#6F6259]">
                Un espacio cálido y familiar pensado para disfrutar una tarde de
                helados o compartir una buena mesa sin apuro.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Boutique Menu */}
      <MenuSection />

      {/* Eventos & Gift Cards (Marietta-inspired boutique services) */}
      <section
        id="eventos"
        className="border-t border-[#E6DACB] bg-[#F3ECE2] py-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#6E7F6B]">
              Experiencias Especiales
            </p>
            <h2 className="mt-2 font-display text-5xl font-medium italic text-[#2C221E]">
              Eventos & Gift Cards
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-3xl border border-[#DFD2C2] bg-[#FAF6F0] p-8 sm:p-10">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#6E7F6B]/15 text-[#52634F]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-3xl font-semibold text-[#2C221E]">
                  Celebraciones & Reservas
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#6F6259]">
                  ¿Cumpleaños, reunión familiar o celebración especial? Preparamos
                  mesas y pedidos especiales de heladería y restaurante para tu grupo.
                </p>
              </div>
              <button
                onClick={() => openWhatsAppInquiry('reservas o eventos especiales')}
                className="mt-7 inline-flex w-fit items-center gap-2 rounded-full border border-[#2C221E] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#2C221E] transition-colors hover:bg-[#2C221E] hover:text-[#FAF6F0]"
              >
                <MessageCircle className="h-4 w-4" />
                Cotizar por WhatsApp
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#DFD2C2] bg-[#FAF6F0] p-8 sm:p-10">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#B58952]/15 text-[#B58952]">
                  <Gift className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-3xl font-semibold text-[#2C221E]">
                  Gift Cards Donde Galindo
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#6F6259]">
                  Regala una tarde de helados artesanales o una cena en Donde Galindo.
                  Tarjetas de regalo digitales listas para enviar a quien quieras.
                </p>
              </div>
              <button
                onClick={() => openWhatsAppInquiry('una Gift Card de Donde Galindo')}
                className="mt-7 inline-flex w-fit items-center gap-2 rounded-full border border-[#2C221E] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#2C221E] transition-colors hover:bg-[#2C221E] hover:text-[#FAF6F0]"
              >
                <MessageCircle className="h-4 w-4" />
                Solicitar Gift Card
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Contacto & Horarios */}
      <section
        id="contacto"
        className="border-t border-[#E6DACB] bg-[#FAF6F0] py-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#6E7F6B]">
            Visítanos
          </p>
          <h2 className="mt-2 font-display text-5xl font-medium italic text-[#2C221E]">
            Horarios & Contacto
          </h2>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <div className="rounded-3xl border border-[#E6DACB] bg-white p-8">
              <Clock className="mx-auto h-6 w-6 text-[#B58952]" />
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#6E7F6B]">
                Horario de Atención
              </p>
              <p className="mt-2 font-display text-3xl font-semibold text-[#2C221E]">
                {SHOP_INFO.hoursWeekday}
              </p>
              <p className="mt-2 text-xs text-[#7A6D63]">
                Lunes, Miércoles a Domingo ·{' '}
                <span className="font-semibold text-[#A64B4B]">
                  {SHOP_INFO.closedDay}
                </span>
              </p>
            </div>

            <div className="rounded-3xl border border-[#E6DACB] bg-white p-8">
              <MapPin className="mx-auto h-6 w-6 text-[#B58952]" />
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#6E7F6B]">
                Nuestro Local
              </p>
              <p className="mt-2 font-display text-3xl font-semibold text-[#2C221E]">
                {SHOP_INFO.name}
              </p>
              <p className="mt-2 text-xs text-[#7A6D63]">
                Gelatería Artesanal ({SHOP_INFO.coneBrand}) & Restaurante
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Boutique Footer */}
      <footer className="border-t border-[#E6DACB] bg-[#2C221E] py-10 px-4 text-center text-[#FAF6F0]">
        <p className="font-display text-2xl font-semibold tracking-[0.16em]">
          DONDE GALINDO
        </p>
        <p className="mt-2 text-[11px] uppercase tracking-[0.24em] text-[#C8B7A6]">
          Gelatería Artesanal & Restaurante · {SHOP_INFO.hoursWeekday} ·{' '}
          {SHOP_INFO.closedDay}
        </p>
      </footer>
    </div>
  );
}
