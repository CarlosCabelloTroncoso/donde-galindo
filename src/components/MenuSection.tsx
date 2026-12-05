import { useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  SHOP_INFO,
  formatCLP,
  type MenuCategoryId,
} from '../data/menu';

export function MenuSection() {
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId>('heladeria');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = MENU_ITEMS.filter((item) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description?.toLowerCase().includes(q) ?? false)
      );
    }
    return item.category === activeCategory;
  });

  const currentCategoryInfo = MENU_CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <section
      id="carta"
      className="relative z-10 border-t border-[#E5EBF2] bg-white py-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#C88A3B]">
            Gelatos & Cocina Chilena
          </p>
          <h2 className="mt-2 font-display text-4xl font-semibold text-[#1B365D] sm:text-5xl">
            Nuestra Carta
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#5A6B82]">
            Descubre nuestros helados en {SHOP_INFO.coneBrand} y todas las
            preparaciones de {SHOP_INFO.name}.
          </p>

          {/* Search */}
          <div className="relative mx-auto mt-7 max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D8DA3]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar sabor, plato o jugo..."
              className="w-full rounded-full border border-[#DCE4EE] bg-[#F8FAFC] py-2.5 pl-11 pr-10 text-sm text-[#1B365D] placeholder:text-[#7D8DA3] focus:border-[#1B365D] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7D8DA3] hover:text-[#1B365D]"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs */}
        {!searchQuery && (
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            {MENU_CATEGORIES.map((cat) => {
              const isActive = cat.id === activeCategory;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-full px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-all ${
                    isActive
                      ? 'bg-[#1B365D] text-white shadow-sm'
                      : 'border border-[#DCE4EE] bg-[#F8FAFC] text-[#5A6B82] hover:border-[#1B365D] hover:text-[#1B365D]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Active Category Header */}
        {!searchQuery && currentCategoryInfo && (
          <div className="mb-8 flex flex-col items-center justify-between gap-1 border-b border-[#E5EBF2] pb-4 sm:flex-row">
            <h3 className="font-display text-3xl font-semibold text-[#1B365D]">
              {currentCategoryInfo.label}
            </h3>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C88A3B]">
              {currentCategoryInfo.subtitle}
            </p>
          </div>
        )}

        {/* Clean 2-Column Menu Grid */}
        <div className="grid gap-x-12 gap-y-6 md:grid-cols-2">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between border-b border-[#EDF1F7] pb-5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2">
                  <h4 className="font-display text-2xl font-medium text-[#1B365D]">
                    {item.name}
                  </h4>
                  {item.badge && (
                    <span className="rounded-full bg-[#C88A3B]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#9E6822]">
                      {item.badge}
                    </span>
                  )}
                </div>
                <div className="hidden flex-1 border-b border-dotted border-[#CFD9E5] sm:block" />
                <span className="shrink-0 font-display text-2xl font-bold text-[#C88A3B]">
                  {formatCLP(item.price)}
                </span>
              </div>

              {item.description && (
                <p className="mt-2 text-xs leading-relaxed text-[#5A6B82]">
                  {item.description}
                </p>
              )}
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="py-12 text-center text-sm text-[#5A6B82]">
            No encontramos resultados para "{searchQuery}".
          </div>
        )}
      </div>
    </section>
  );
}
