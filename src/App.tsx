import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, MapPin, Clock, MessageCircle, X, Plus, Minus, Menu } from 'lucide-react';
import {
  CHISPA_FLAVORS,
  ChispaGelatoStage3D,
  type ChispaFlavor,
} from './components/ChispaGelatoStage3D';
import { ChispaMenuSection } from './components/ChispaMenuSection';
import { CartaPage } from './components/CartaPage';
import { CartaCurtain } from './components/CartaCurtain';
import { MENU_ITEMS, SHOP_INFO, formatCLP, type MenuItem } from './data/menu';

const GOOGLE_MAPS_URL = 'https://share.google/oyM2kPDKGUhSfeERl';

function RatingDots({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between border-b border-[#f8efdd]/25 py-2.5">
      <span className="font-mono-label text-[11px] text-[#f8efdd]/90">{label}</span>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((dot) => (
          <span
            key={dot}
            className={`h-2.5 w-2.5 rounded-full border border-[#f8efdd] ${
              dot <= value ? 'bg-[#f8efdd]' : 'bg-transparent'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [activeFlavor, setActiveFlavor] = useState<ChispaFlavor>(CHISPA_FLAVORS[0]);
  const [scoopsCount, setScoopsCount] = useState<1 | 2 | 3>(2);
  const [cart, setCart] = useState<Record<string, { item: MenuItem; qty: number }>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'home' | 'carta'>('home');
  const [curtain, setCurtain] = useState<{ active: boolean; target: 'home' | 'carta'; label: string }>({
    active: false,
    target: 'carta',
    label: '¡Carta!',
  });

  const navigateWithCurtain = useCallback((target: 'home' | 'carta', label: string) => {
    setMobileMenuOpen(false);
    setCurtain({ active: true, target, label });
  }, []);

  const handleCurtainMidpoint = useCallback(() => {
    setCurrentView(curtain.target);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [curtain.target]);

  const handleCurtainComplete = useCallback(() => {
    setCurtain((prev) => ({ ...prev, active: false }));
  }, []);
  const [navVisible, setNavVisible] = useState(true);
  const [stageActive, setStageActive] = useState(true);
  const [footerRevealed, setFooterRevealed] = useState(false);
  const scrollProgressRef = useRef(0);
  const stageWrapperRef = useRef<HTMLDivElement>(null);
  const saboresTrackRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const footerWordmarkRef = useRef<HTMLDivElement>(null);
  const lastScrollYRef = useRef(0);
  const lastFlavorIdxRef = useRef(0);
  const scrollVelocityRef = useRef(0);

  useEffect(() => {
    const el = stageWrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setStageActive(entry.isIntersecting),
      { rootMargin: '150px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = footerWordmarkRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setFooterRevealed(entry.isIntersecting),
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;
    let offsetX = 0;

    const tick = () => {
      const el = marqueeTrackRef.current;
      if (el) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          // Gentle idle drift to the left + scroll velocity (down = left, up = right)
          offsetX -= 0.45 + scrollVelocityRef.current * 0.35;
          scrollVelocityRef.current *= 0.88; // smooth inertia decay

          // Seamless infinite wrap
          if (offsetX <= -halfWidth) offsetX += halfWidth;
          if (offsetX > 0) offsetX -= halfWidth;

          el.style.transform = `translate3d(${offsetX.toFixed(2)}px, 0, 0)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      const deltaY = currentY - lastScrollYRef.current;
      scrollVelocityRef.current = Math.max(-45, Math.min(45, scrollVelocityRef.current + deltaY * 0.5));

      if (currentY < 40) {
        setNavVisible(true);
      } else if (deltaY > 8) {
        setNavVisible(false);
      } else if (deltaY < -8) {
        setNavVisible(true);
      }
      lastScrollYRef.current = currentY;

      const el = stageWrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      // Write directly to ref: ZERO React re-renders during scroll!
      scrollProgressRef.current = scrolled / total;

      // Auto-cycle flavors smoothly as the user scrolls through #sabores (only updates state when index changes)
      const track = saboresTrackRef.current;
      if (track) {
        const tRect = track.getBoundingClientRect();
        const tScrollable = track.offsetHeight - window.innerHeight;
        if (tScrollable > 0 && tRect.top <= 0 && tRect.bottom >= window.innerHeight) {
          const localP = Math.min(Math.max(-tRect.top / tScrollable, 0), 0.999);
          const idx = Math.floor(localP * CHISPA_FLAVORS.length);
          if (idx !== lastFlavorIdxRef.current) {
            lastFlavorIdxRef.current = idx;
            setActiveFlavor(CHISPA_FLAVORS[idx]);
          }
        }
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const sizePrices: Record<1 | 2 | 3, { label: string; price: number; id: string }> = {
    1: { label: 'Simple', price: 1500, id: 'helado-simple' },
    2: { label: 'Doble', price: 2000, id: 'helado-doble' },
    3: { label: 'Triple', price: 3500, id: 'helado-triple' },
  };

  const addToCart = (item: MenuItem) => {
    setCart((prev) => ({
      ...prev,
      [item.id]: { item, qty: (prev[item.id]?.qty ?? 0) + 1 },
    }));
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => {
      const existing = prev[itemId];
      if (!existing) return prev;
      if (existing.qty <= 1) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return { ...prev, [itemId]: { ...existing, qty: existing.qty - 1 } };
    });
  };

  const addCurrentCone = () => {
    const targetId = sizePrices[scoopsCount].id;
    const item = MENU_ITEMS.find((m) => m.id === targetId);
    if (item) {
      addToCart(item);
      setDrawerOpen(true);
    }
  };

  const cartEntries = Object.values(cart);
  const totalItems = cartEntries.reduce((s, e) => s + e.qty, 0);
  const totalPrice = cartEntries.reduce((s, e) => s + e.item.price * e.qty, 0);

  const sendWhatsAppOrder = () => {
    const lines = [
      `Hola ${SHOP_INFO.name}! Quisiera pedir:`,
      '',
      ...cartEntries.map(
        ({ item, qty }) => `• ${qty}x ${item.name} (${formatCLP(item.price * qty)})`
      ),
      '',
      `*Total estimado: ${formatCLP(totalPrice)}*`,
    ];
    window.open(
      `https://wa.me/${SHOP_INFO.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div
      className="min-h-screen transition-colors duration-700"
      style={{ backgroundColor: activeFlavor.bg }}
    >
      {/* Chispa-exact Fixed Top Navbar (hides smoothly on scroll down) */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 px-5 py-4 transition-all duration-300 ease-out sm:px-10 ${
          navVisible
            ? 'translate-y-0 opacity-100'
            : '-translate-y-full pointer-events-none opacity-0'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between">
          {/* Left Starburst + GALINDO Wordmark */}
          <a
            href="#top"
            onClick={() => setCurrentView('home')}
            className={`flex items-center gap-2.5 ${
              currentView === 'carta' ? 'text-[#1a1220]' : 'text-[#f8efdd]'
            }`}
          >
            <svg
              className={`h-6 w-6 ${
                currentView === 'carta' ? 'fill-[#1a1220]' : 'fill-[#f8efdd]'
              }`}
              viewBox="0 0 24 24"
            >
              <path d="M12 0l2.6 7.4L22 5l-5.2 6L24 14l-7.8 1.2L18 23l-6-5.4L6 23l1.8-7.8L0 14l7.2-3L2 5l7.4 2.4z" />
            </svg>
            <span className="font-display text-2xl tracking-tight">
              GALINDO
            </span>
          </a>

          {/* Center Nav Links */}
          <nav
            className={`hidden items-center gap-7 text-sm font-semibold md:flex ${
              currentView === 'carta' ? 'text-[#1a1220]' : 'text-[#f8efdd]'
            }`}
          >
            <a
              href="#sabores"
              onClick={() => setCurrentView('home')}
              className="transition-opacity hover:opacity-75"
            >
              Sabores
            </a>
            <button
              onClick={() => navigateWithCurtain('carta', '¡Carta!')}
              className="cursor-pointer transition-opacity hover:opacity-75"
            >
              ¡Carta!
            </button>
            <a
              href="#historia"
              onClick={() => setCurrentView('home')}
              className="transition-opacity hover:opacity-75"
            >
              Historia
            </a>
          </nav>

          {/* Right Cream Pill Button + Mobile Hamburger (Chispa style) */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-2 rounded-full bg-[#f8efdd] py-1.5 pr-1.5 pl-3.5 text-xs font-bold text-[#1a1220] shadow-md transition-transform hover:scale-105 sm:gap-2.5 sm:pr-2 sm:pl-4 sm:text-sm"
            >
              <span>Pedido</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ffb000] text-xs font-extrabold text-[#1a1220] sm:h-7 sm:w-7">
                {totalItems}
              </span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f8efdd] text-[#1a1220] shadow-md transition-transform active:scale-95 md:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-4 w-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </header>

      {currentView === 'carta' ? (
        <CartaPage
          cart={cart}
          onAdd={addToCart}
          onRemove={removeFromCart}
          onBackHome={() => navigateWithCurtain('home', 'GALINDO')}
        />
      ) : (
        <>
      {/* CONTINUOUS FIXED 3D STAGE WRAPPER (Hero + Los Sabores share ONE scroll-choreographed 3D scene!) */}
      <div ref={stageWrapperRef} className="relative">
        {/* Sticky Full-Screen 3D Canvas + Giant Background GALINDO */}
        <div className="pointer-events-none sticky top-0 z-0 h-screen w-full overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
            <div className="absolute -top-12 h-72 w-72 rounded-full bg-[#ffb000]/65 sm:h-96 sm:w-96" />
            <span className="font-display select-none text-[24vw] leading-none text-[#f8efdd]/90">
              GALINDO
            </span>
          </div>
          <div className="relative z-10 h-full w-full">
            <ChispaGelatoStage3D
              flavor={activeFlavor}
              scoopsCount={scoopsCount}
              scrollProgressRef={scrollProgressRef}
              active={stageActive}
            />
          </div>
        </div>

        {/* SECTION 1: HERO Overlay (pulled up over sticky 3D stage) */}
        <section
          id="top"
          className="relative z-10 -mt-[100vh] flex min-h-screen w-full flex-col justify-between bg-gradient-to-t from-black/45 via-transparent to-black/20 px-4 pt-20 pb-8 sm:px-10 sm:pt-24"
        >
          <div className="mx-auto flex w-full max-w-[1440px] justify-between">
            <p className="font-mono-label text-[10px] text-[#f8efdd]/90 sm:text-[11px]">
              HELADOS SAN FRANCISCO · CALIDAD Y PRECIO
            </p>
            <p className="font-mono-label hidden text-[11px] text-[#f8efdd]/90 sm:block">
              {SHOP_INFO.hoursWeekday} · {SHOP_INFO.closedDay}
            </p>
          </div>

          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h1 className="font-display text-3xl uppercase text-[#f8efdd] drop-shadow-sm sm:text-5xl lg:text-6xl">
                HELADOS SAN FRANCISCO.
                <br />
                CALIDAD Y PRECIO.
              </h1>
              <p className="font-script -mt-1 text-3xl text-[#ffb000] drop-shadow-sm sm:-mt-2 sm:text-5xl">
                demasiado bueno.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4 sm:mt-6 sm:gap-5">
                <a
                  href="#sabores"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1a1220] px-6 py-3 text-xs font-bold text-[#f8efdd] transition-transform hover:scale-105 sm:px-7 sm:py-3.5 sm:text-sm"
                >
                  Conoce los sabores <ArrowRight className="h-4 w-4" />
                </a>
                <button
                  onClick={() => navigateWithCurtain('carta', '¡Carta!')}
                  className="inline-flex cursor-pointer items-center gap-1.5 border-b border-[#f8efdd] pb-1 text-xs font-medium text-[#f8efdd] transition-opacity hover:opacity-80 sm:text-sm"
                >
                  o ver la carta <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="font-mono-label hidden items-center gap-4 text-[11px] text-[#f8efdd]/90 md:flex">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#ffb000]" />
                MUEVE EL MOUSE
              </span>
              <span>SCROLL ↓</span>
            </div>
          </div>
        </section>

        {/* SECTION 2: (02) LOS SABORES — Scroll-driven flavor carousel (like Chispa!) */}
        <section
          id="sabores"
          ref={saboresTrackRef}
          className="relative z-10 h-[360vh]"
        >
          <div className="sticky top-0 flex min-h-screen flex-col justify-between bg-gradient-to-t from-black/55 via-black/15 to-transparent px-4 py-16 sm:px-10 sm:py-20">
          <div className="mx-auto flex w-full max-w-[1440px] justify-between">
            <p className="font-mono-label text-[11px] text-[#f8efdd]/90 sm:text-xs">(02) LOS SABORES</p>
            <p className="font-mono-label text-[11px] text-[#f8efdd]/90 sm:text-xs">
              SIMPLE · DOBLE · TRIPLE
            </p>
          </div>

          <div className="mx-auto mt-auto grid w-full max-w-[1440px] items-center gap-3 pb-2 lg:my-auto lg:grid-cols-12 lg:gap-10 lg:py-10">
            {/* Left Flavor Info */}
            <div className="rounded-2xl bg-black/35 p-4 backdrop-blur-md lg:col-span-4 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <p className="font-mono-label text-[10px] text-[#ffb000] sm:text-xs">
                {activeFlavor.number} — {activeFlavor.code}
              </p>
              <h2 className="font-display mt-1 text-2xl uppercase text-[#f8efdd] sm:text-4xl lg:mt-2 lg:text-6xl">
                {activeFlavor.name}
              </h2>
              <p className="mt-1.5 hidden text-sm font-medium text-[#f8efdd]/95 sm:block lg:mt-4 lg:text-base">
                {activeFlavor.subtitle}
              </p>

              {/* Size Switcher (Simple / Doble / Triple) */}
              <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-5 sm:gap-2">
                {([1, 2, 3] as const).map((count) => (
                  <button
                    key={count}
                    onClick={() => setScoopsCount(count)}
                    className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-all sm:px-4 sm:py-2 sm:text-xs ${
                      scoopsCount === count
                        ? 'bg-[#ffb000] text-[#1a1220]'
                        : 'border border-[#f8efdd]/45 bg-black/25 text-[#f8efdd] hover:bg-[#f8efdd]/15'
                    }`}
                  >
                    {sizePrices[count].label} ({formatCLP(sizePrices[count].price)})
                  </button>
                ))}
              </div>
            </div>

            {/* Center Spacer (keeps the live 3D gelato unobstructed in the middle on desktop!) */}
            <div className="hidden lg:col-span-4 lg:block" />

            {/* Right Dot-Rating Meter + Price + Add Button */}
            <div className="rounded-2xl bg-black/35 p-4 backdrop-blur-md lg:col-span-4 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <div className="hidden border-t border-[#f8efdd]/25 lg:block">
                <RatingDots label="DULCE" value={activeFlavor.ratings.dulce} />
                <RatingDots label="CREMOSO" value={activeFlavor.ratings.cremoso} />
                <RatingDots label="FRUTAL" value={activeFlavor.ratings.frutal} />
                <RatingDots label="CRUJIENTE" value={activeFlavor.ratings.crujiente} />
              </div>

              <div className="flex items-center justify-between gap-3 lg:mt-8">
                <span className="font-display text-3xl text-[#f8efdd] sm:text-5xl lg:text-6xl">
                  {formatCLP(sizePrices[scoopsCount].price)}
                </span>
                <button
                  onClick={addCurrentCone}
                  className="rounded-full bg-[#f8efdd] px-5 py-3 text-xs font-extrabold text-[#1a1220] shadow-lg transition-transform hover:scale-105 sm:px-7 sm:py-4 sm:text-sm"
                >
                  Agregar +
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Circular Flavor Switcher */}
          <div className="mx-auto mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {CHISPA_FLAVORS.map((flav, idx) => {
              const isSelected = flav.id === activeFlavor.id;
              return (
                <button
                  key={flav.id}
                  onClick={() => {
                    lastFlavorIdxRef.current = idx;
                    setActiveFlavor(flav);
                  }}
                  title={flav.name}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition-transform hover:scale-110 sm:h-14 sm:w-14 ${
                    isSelected
                      ? 'scale-110 border-[#ffb000] bg-[#f8efdd] shadow-lg'
                      : 'border-[#f8efdd]/45 bg-[#f8efdd]/20'
                  }`}
                >
                  <span
                    className="h-6 w-6 rounded-full border border-[#1a1220]/20 sm:h-8 sm:w-8"
                    style={{ backgroundColor: flav.bg }}
                  />
                </button>
              );
            })}
          </div>
          </div>
        </section>
      </div>

      {/* SECTION 3: SOLID CREAM (#f8efdd) — LA CARTA */}
      <ChispaMenuSection
        cart={cart}
        onAdd={addToCart}
        onRemove={removeFromCart}
      />

      {/* SECTION 4: SOLID DARK INK (#1a1220) — MONUMENTAL MARQUEE + HISTORIA & DÓNDE ESTAMOS */}
      <section
        id="historia"
        className="relative z-20 overflow-hidden bg-[#1a1220] pt-14 pb-24 text-[#f8efdd] sm:pt-20"
      >
        {/* Monumental Yellow Marquee (Chispa-exact: slow idle drift + scroll-direction physics) */}
        <div className="mb-16 overflow-hidden sm:mb-20">
          <div
            ref={marqueeTrackRef}
            className="flex w-max will-change-transform"
          >
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center gap-10 pr-10 sm:gap-14 sm:pr-14">
                {[
                  'DEL BARQUILLO',
                  'A TU MESA',
                  'DONDE GALINDO',
                  'BARQUILLOS SAN FRANCISCO',
                ].map((phrase, idx) => (
                  <span key={idx} className="flex items-center gap-10 sm:gap-14">
                    <span className="font-display text-[clamp(3.2rem,9vw,8.5rem)] uppercase leading-none text-[#ffb000]">
                      {phrase}
                    </span>
                    {/* Inline illustrated Barquillo icon matching Chispa's cart */}
                    <svg
                      viewBox="0 0 64 80"
                      className="h-[clamp(2.8rem,7.5vw,7rem)] w-auto shrink-0"
                      aria-hidden="true"
                    >
                      <path d="M18 40 L46 40 L32 76 Z" fill="#d49147" stroke="#f8efdd" strokeWidth="2.5" strokeLinejoin="round" />
                      <line x1="23" y1="42" x2="36" y2="64" stroke="#5c321d" strokeWidth="2" />
                      <line x1="41" y1="42" x2="28" y2="64" stroke="#5c321d" strokeWidth="2" />
                      <circle cx="32" cy="30" r="14" fill="#f8efdd" stroke="#1a1220" strokeWidth="2.5" />
                      <circle cx="32" cy="17" r="11" fill="#d81560" stroke="#1a1220" strokeWidth="2.5" />
                      <circle cx="32" cy="8" r="5" fill="#ffb000" stroke="#1a1220" strokeWidth="2" />
                    </svg>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-10 lg:grid-cols-12 lg:items-center lg:px-14">
          <div className="lg:col-span-7">
            <p className="font-mono-label text-xs text-[#ffb000]">
              (04) HISTORIA & UBICACIÓN
            </p>
            <h2 className="font-display mt-3 text-5xl uppercase text-[#f8efdd] sm:text-6xl">
              BIENVENIDOS A DONDE GALINDO.
            </h2>
            <p className="font-script -mt-1 text-4xl text-[#ffb000] sm:text-5xl">
              tradición y sabor real.
            </p>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#f8efdd]/80">
              Servimos helados artesanales en crujientes{' '}
              <strong className="text-[#f8efdd]">{SHOP_INFO.coneBrand}</strong>{' '}
              (Simple $1.500 · Doble $2.000 · Triple $3.500) junto a toda nuestra
              cocina chilena preparada al momento.
            </p>
          </div>

          <div className="space-y-6 rounded-3xl border border-[#f8efdd]/15 bg-[#241a2b] p-8 lg:col-span-5">
            <div className="flex items-start gap-3.5">
              <Clock className="mt-1 h-5 w-5 text-[#ffb000]" />
              <div>
                <p className="font-mono-label text-xs text-[#ffb000]">HORARIOS</p>
                <p className="mt-1 text-lg font-bold text-[#f8efdd]">
                  {SHOP_INFO.hoursWeekday}
                </p>
                <p className="text-sm text-[#f8efdd]/70">
                  Lunes, Miércoles a Domingo · {SHOP_INFO.closedDay}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 border-t border-[#f8efdd]/10 pt-5">
              <MapPin className="mt-1 h-5 w-5 text-[#ffb000]" />
              <div>
                <p className="font-mono-label text-xs text-[#ffb000]">DÓNDE ESTAMOS</p>
                <p className="mt-1 text-sm text-[#f8efdd]/80">
                  {SHOP_INFO.name} · Heladería & Restaurante
                </p>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#ffb000] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#1a1220] transition-transform hover:scale-105"
                >
                  Abrir en Google Maps <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
        </>
      )}

      {/* SECTION 5: CAFE ROBLE FOOTER (with giant golden GALINDO wordmark) */}
      <footer className="relative z-20 overflow-hidden bg-[#4A2E1B] pt-20 text-[#f8efdd]">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-5xl uppercase text-[#f8efdd] sm:text-7xl">
              SIEMPRE
            </h2>
            <p className="font-script -mt-2 text-5xl text-[#ffb000] sm:-mt-3 sm:text-7xl">
              con antojo.
            </p>
            <p className="mt-4 max-w-md text-sm text-[#f8efdd]/90">
              Pasa por {SHOP_INFO.name} de {SHOP_INFO.hoursWeekday} ({SHOP_INFO.closedDay})
              o escríbenos directo por WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:col-span-6">
            <div>
              <p className="font-mono-label text-[11px] text-[#ffb000]">SABORES</p>
              <ul className="mt-3 space-y-2 text-sm font-semibold">
                {CHISPA_FLAVORS.map((f) => (
                  <li key={f.id}>
                    <a
                      href="#sabores"
                      onClick={() => setActiveFlavor(f)}
                      className="hover:underline"
                    >
                      {f.code}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono-label text-[11px] text-[#ffb000]">GALINDO</p>
              <ul className="mt-3 space-y-2 text-sm font-semibold">
                <li><a href="#sabores" className="hover:underline">Sabores</a></li>
                <li><a href="#carta" className="hover:underline">La Carta</a></li>
                <li><a href="#historia" className="hover:underline">Horarios</a></li>
              </ul>
            </div>

            <div>
              <p className="font-mono-label text-[11px] text-[#ffb000]">HOLA</p>
              <ul className="mt-3 space-y-2 text-sm font-semibold">
                <li>
                  <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    Google Maps
                  </a>
                </li>
                <li>
                  <a href="https://instagram.com/gelateria.donde_galindo" target="_blank" rel="noopener noreferrer" className="hover:underline">
                    @gelateria.donde_galindo
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${SHOP_INFO.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    WhatsApp
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Monumental yellow GALINDO wordmark (stays yellow, gentle bouncy lift on hover like Chispa) */}
        <div
          ref={footerWordmarkRef}
          className="mt-10 select-none overflow-hidden px-2 text-center leading-none"
        >
          <div
            className="font-display inline-flex w-full justify-center text-[17.5vw] leading-[0.84] text-[#ffb000] transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transform: footerRevealed ? 'translateY(8%)' : 'translateY(105%)',
            }}
          >
            {'GALINDO'.split('').map((letter, idx) => (
              <span
                key={idx}
                className="inline-block cursor-default transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-4"
              >
                {letter}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Copyright & Volver Arriba bar (identical to Chispa) */}
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-[#f8efdd]/15 px-5 py-5 text-[#f8efdd]/80 sm:flex-row sm:px-10">
          <p className="font-mono-label text-[11px]">
            © 2026 DONDE GALINDO · HELADOS SAN FRANCISCO & RESTAURANTE
          </p>
          <a
            href="#top"
            className="font-mono-label text-[11px] text-[#f8efdd] transition-colors hover:text-[#ffb000]"
          >
            VOLVER ARRIBA ↑
          </a>
        </div>
      </footer>

      {/* Full-Screen Mobile Hamburger Menu (Chispa style) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-between bg-[#1a1220] px-6 py-6 text-[#f8efdd] md:hidden">
          <div className="flex items-center justify-between">
            <span className="font-display text-2xl tracking-tight text-[#ffb000]">
              GALINDO
            </span>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="font-mono-label inline-flex items-center gap-1.5 rounded-full border border-[#f8efdd]/40 px-4 py-1.5 text-xs font-bold text-[#f8efdd]"
            >
              CERRAR <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <nav className="flex flex-col gap-5">
            <a
              href="#top"
              onClick={() => {
                setCurrentView('home');
                setMobileMenuOpen(false);
              }}
              className="font-display text-5xl uppercase text-[#f8efdd] transition-colors hover:text-[#ffb000]"
            >
              INICIO
            </a>
            <a
              href="#sabores"
              onClick={() => {
                setCurrentView('home');
                setMobileMenuOpen(false);
              }}
              className="font-display text-5xl uppercase text-[#f8efdd] transition-colors hover:text-[#ffb000]"
            >
              SABORES
            </a>
            <button
              onClick={() => navigateWithCurtain('carta', '¡Carta!')}
              className="font-display text-left text-5xl uppercase text-[#ffb000] transition-colors hover:text-[#f8efdd]"
            >
              ¡CARTA!
            </button>
            <a
              href="#historia"
              onClick={() => {
                setCurrentView('home');
                setMobileMenuOpen(false);
              }}
              className="font-display text-5xl uppercase text-[#f8efdd] transition-colors hover:text-[#ffb000]"
            >
              HISTORIA
            </a>
          </nav>

          <div className="flex items-center justify-between border-t border-[#f8efdd]/15 pt-5">
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-label text-xs text-[#ffb000]"
            >
              GOOGLE MAPS →
            </a>
            <a
              href={`https://wa.me/${SHOP_INFO.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-label text-xs text-[#f8efdd]"
            >
              WHATSAPP →
            </a>
          </div>
        </div>
      )}

      {/* Slide-out Cart Drawer (Chispa's "Hielera" drawer) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#1a1220]/70 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col justify-between bg-[#f8efdd] p-6 text-[#1a1220] shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b-2 border-[#1a1220] pb-4">
                <h3 className="font-display text-3xl uppercase">TU PEDIDO</h3>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="font-mono-label inline-flex items-center gap-1 rounded-full border-2 border-[#1a1220] px-3 py-1 text-xs font-bold hover:bg-[#1a1220] hover:text-[#f8efdd]"
                >
                  CERRAR <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {cartEntries.length === 0 ? (
                <p className="mt-10 text-center text-sm text-[#1a1220]/70">
                  Tu pedido está vacío. Agrega un barquillo o plato de la carta.
                </p>
              ) : (
                <div className="mt-5 max-h-[60vh] space-y-3 overflow-y-auto pr-1">
                  {cartEntries.map(({ item, qty }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border-2 border-[#1a1220] bg-[#ecdfc6]/50 p-3"
                    >
                      <div>
                        <p className="font-bold text-[#1a1220]">{item.name}</p>
                        <p className="text-xs font-bold text-[#6E3F1D]">
                          {formatCLP(item.price * qty)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a1220] text-[#f8efdd]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-xs font-extrabold">{qty}</span>
                        <button
                          onClick={() => addToCart(item)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6E3F1D] text-[#f8efdd]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cartEntries.length > 0 && (
              <div className="border-t-2 border-[#1a1220] pt-4">
                <div className="mb-4 flex items-baseline justify-between">
                  <span className="font-mono-label text-xs font-bold">TOTAL ESTIMADO</span>
                  <span className="font-display text-3xl text-[#1a1220]">
                    {formatCLP(totalPrice)}
                  </span>
                </div>
                <button
                  onClick={sendWhatsAppOrder}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 text-sm font-extrabold text-[#082112] transition-opacity hover:opacity-90"
                >
                  <MessageCircle className="h-5 w-5" />
                  Enviar pedido por WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Chispa-exact Liquid Wave Curtain Transition */}
      <CartaCurtain
        active={curtain.active}
        label={curtain.label}
        onMidpoint={handleCurtainMidpoint}
        onComplete={handleCurtainComplete}
      />
    </div>
  );
}
