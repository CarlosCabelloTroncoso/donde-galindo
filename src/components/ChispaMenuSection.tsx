import { memo, useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  formatCLP,
  type MenuCategoryId,
  type MenuItem,
} from '../data/menu';

interface ChispaMenuSectionProps {
  cart: Record<string, { item: MenuItem; qty: number }>;
  onAdd: (item: MenuItem) => void;
  onRemove: (itemId: string) => void;
}

export const ChispaMenuSection = memo(function ChispaMenuSection({
  cart,
  onAdd,
  onRemove,
}: ChispaMenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId>('heladeria');
  const items = MENU_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section
      id="carta"
      className="relative z-20 bg-[#f8efdd] py-24 px-5 text-[#1a1220] sm:px-10 lg:px-14"
    >
      <div className="mx-auto max-w-6xl">
        {/* Chispa-exact solid cream header */}
        <div className="mb-14">
          <p className="font-mono-label text-xs font-medium text-[#1a1220]/70">
            (03) LA CARTA COMPLETA
          </p>
          <h2 className="font-display mt-3 text-4xl uppercase text-[#1a1220] sm:text-6xl lg:text-[5.5rem]">
            SIMPLE, DOBLE, TRIPLE.
          </h2>
          <p className="font-script -mt-1 text-4xl text-[#6E3F1D] sm:-mt-2 sm:text-6xl lg:text-7xl">
            pídelo todo.
          </p>
          <p className="mt-5 max-w-xl text-base text-[#1a1220]/75">
            Desde nuestros helados en Barquillos San Francisco hasta toda nuestra
            cocina chilena. Agrega lo que quieras a tu pedido y envíalo directo por
            WhatsApp.
          </p>
        </div>

        {/* Category Pills */}
        <div className="mb-10 flex flex-wrap gap-2">
          {MENU_CATEGORIES.map((cat) => {
            const isActive = cat.id === activeCategory;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all ${
                  isActive
                    ? 'bg-[#1a1220] text-[#f8efdd]'
                    : 'border-2 border-[#1a1220]/20 bg-[#ecdfc6]/60 text-[#1a1220] hover:border-[#1a1220]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Menu Cards Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const qty = cart[item.id]?.qty ?? 0;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#1a1220] bg-[#f8efdd] p-5 shadow-[4px_4px_0px_#1a1220] transition-transform hover:-translate-y-0.5"
              >
                <div>
                  {item.image && (
                    <div className="mb-3.5 overflow-hidden rounded-xl border border-[#1a1220]/20 bg-[#ecdfc6]">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="h-40 w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl uppercase leading-tight text-[#1a1220]">
                      {item.name}
                    </h3>
                    <span className="shrink-0 rounded-full bg-[#ffb000] px-3 py-1 text-xs font-extrabold text-[#1a1220]">
                      {formatCLP(item.price)}
                    </span>
                  </div>
                  {item.description && (
                    <p className="mt-2.5 text-sm leading-snug text-[#1a1220]/75">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-end">
                  {qty === 0 ? (
                    <button
                      onClick={() => onAdd(item)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1a1220] px-4 py-2 text-xs font-bold text-[#f8efdd] transition-colors hover:bg-[#6E3F1D]"
                    >
                      Agregar <Plus className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#1a1220] bg-[#ecdfc6] p-1">
                      <button
                        onClick={() => onRemove(item.id)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a1220] text-[#f8efdd]"
                        aria-label="Quitar"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-5 text-center text-xs font-extrabold text-[#1a1220]">
                        {qty}
                      </span>
                      <button
                        onClick={() => onAdd(item)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6E3F1D] text-[#f8efdd]"
                        aria-label="Agregar"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});
