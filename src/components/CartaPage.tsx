import { useState } from 'react';
import { ArrowLeft, Plus, Minus, Search, X } from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  SHOP_INFO,
  formatCLP,
  type MenuCategoryId,
  type MenuItem,
} from '../data/menu';

interface CartaPageProps {
  cart: Record<string, { item: MenuItem; qty: number }>;
  onAdd: (item: MenuItem) => void;
  onRemove: (itemId: string) => void;
  onBackHome: () => void;
}

const CATEGORY_EMOJI: Record<MenuCategoryId, string> = {
  heladeria: '🍦',
  novedad: '⭐',
  'para-disfrutar': '🍽️',
  sandwich: '🍔',
  ensaladas: '🥗',
  agregados: '🍟',
  ninos: '🧒',
  liquidos: '🥤',
};

export function CartaPage({
  cart,
  onAdd,
  onRemove,
  onBackHome,
}: CartaPageProps) {
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId | 'todas'>('todas');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = MENU_ITEMS.filter((item) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description?.toLowerCase().includes(q) ?? false)
      );
    }
    if (activeCategory === 'todas') return true;
    return item.category === activeCategory;
  });

  return (
    <main className="min-h-screen bg-[#f8efdd] pt-24 pb-20 text-[#1a1220]">
      <div className="mx-auto max-w-6xl px-5 sm:px-10">
        {/* Back button */}
        <button
          onClick={onBackHome}
          className="font-mono-label mb-8 inline-flex items-center gap-2 rounded-full border-2 border-[#1a1220] px-4 py-1.5 text-xs font-bold text-[#1a1220] transition-colors hover:bg-[#1a1220] hover:text-[#f8efdd]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Volver al inicio
        </button>

        {/* Giant Chispa Lotería-style Header */}
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono-label text-xs text-[#6E3F1D]">
              DONDE GALINDO · {SHOP_INFO.hoursWeekday} · {SHOP_INFO.closedDay}
            </p>
            <h1 className="font-display mt-2 text-6xl uppercase text-[#1a1220] sm:text-8xl">
              ¡CARTA!
            </h1>
            <p className="font-script -mt-2 text-4xl text-[#6E3F1D] sm:text-5xl">
              elige tus favoritos.
            </p>
          </div>

          {/* Search input */}
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1a1220]/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar plato, helado o jugo..."
              className="w-full rounded-full border-2 border-[#1a1220] bg-[#ecdfc6]/50 py-2.5 pl-11 pr-9 text-sm font-medium text-[#1a1220] placeholder:text-[#1a1220]/50 focus:bg-[#f8efdd] focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#1a1220]/60 hover:text-[#1a1220]"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        {!searchQuery && (
          <div className="mb-10 flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCategory('todas')}
              className={`rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                activeCategory === 'todas'
                  ? 'bg-[#1a1220] text-[#f8efdd]'
                  : 'border-2 border-[#1a1220]/25 bg-[#ecdfc6]/50 text-[#1a1220] hover:border-[#1a1220]'
              }`}
            >
              Todas ({MENU_ITEMS.length})
            </button>
            {MENU_CATEGORIES.map((cat) => {
              const isActive = cat.id === activeCategory;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                    isActive
                      ? 'bg-[#1a1220] text-[#f8efdd]'
                      : 'border-2 border-[#1a1220]/25 bg-[#ecdfc6]/50 text-[#1a1220] hover:border-[#1a1220]'
                  }`}
                >
                  {CATEGORY_EMOJI[cat.id]} {cat.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Lotería-style Collectible Card Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, idx) => {
            const qty = cart[item.id]?.qty ?? 0;
            const cardNumber = String(idx + 1).padStart(2, '0');
            return (
              <article
                key={item.id}
                className="group flex flex-col justify-between rounded-2xl border-2 border-[#1a1220] bg-[#f8efdd] p-2 shadow-[5px_5px_0px_#1a1220] transition-transform hover:-translate-y-1"
              >
                {/* Inner Lotería-style double border */}
                <div className="flex h-full flex-col justify-between rounded-xl border border-[#1a1220]/30 p-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-label text-[11px] font-bold text-[#6E3F1D]">
                        N° {cardNumber}
                      </span>
                      <span className="rounded-full bg-[#ffb000] px-3 py-0.5 text-xs font-extrabold text-[#1a1220]">
                        {formatCLP(item.price)}
                      </span>
                    </div>

                    {item.image ? (
                      <div className="my-3.5 overflow-hidden rounded-xl border border-[#1a1220]/20 bg-[#ecdfc6]">
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="my-4 flex h-20 items-center justify-center rounded-xl bg-[#ecdfc6]/70 text-4xl">
                        {CATEGORY_EMOJI[item.category]}
                      </div>
                    )}

                    <h2 className="font-display text-2xl uppercase leading-tight text-[#1a1220]">
                      {item.name}
                    </h2>

                    {item.description && (
                      <p className="mt-2 text-xs leading-relaxed text-[#1a1220]/75">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#1a1220]/15 pt-3">
                    <span className="font-mono-label text-[10px] text-[#1a1220]/60">
                      {item.badge ?? 'DONDE GALINDO'}
                    </span>

                    {qty === 0 ? (
                      <button
                        onClick={() => onAdd(item)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#1a1220] px-4 py-1.5 text-xs font-bold text-[#f8efdd] transition-colors hover:bg-[#6E3F1D]"
                      >
                        Agregar <Plus className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#1a1220] bg-[#ecdfc6] p-0.5">
                        <button
                          onClick={() => onRemove(item.id)}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1a1220] text-[#f8efdd]"
                          aria-label="Quitar"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-4 text-center text-xs font-extrabold">
                          {qty}
                        </span>
                        <button
                          onClick={() => onAdd(item)}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-[#6E3F1D] text-[#f8efdd]"
                          aria-label="Agregar"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="rounded-2xl border-2 border-[#1a1220] bg-[#ecdfc6]/50 py-14 text-center text-sm font-medium text-[#1a1220]/75">
            No encontramos resultados para "{searchQuery}".
          </div>
        )}
      </div>
    </main>
  );
}
