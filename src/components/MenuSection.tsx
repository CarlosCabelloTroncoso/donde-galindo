import { useState } from 'react';
import { Plus, Minus, ShoppingBag, MessageCircle, Search, X } from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  SHOP_INFO,
  formatCLP,
  type MenuCategoryId,
  type MenuItem,
} from '../data/menu';

interface CartItem {
  item: MenuItem;
  qty: number;
}

export function MenuSection() {
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId>('heladeria');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [cartOpen, setCartOpen] = useState(false);

  const addToCart = (item: MenuItem) => {
    setCart((prev) => ({
      ...prev,
      [item.id]: {
        item,
        qty: (prev[item.id]?.qty ?? 0) + 1,
      },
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
      return {
        ...prev,
        [itemId]: { ...existing, qty: existing.qty - 1 },
      };
    });
  };

  const cartEntries = Object.values(cart);
  const totalItems = cartEntries.reduce((sum, entry) => sum + entry.qty, 0);
  const totalPrice = cartEntries.reduce(
    (sum, entry) => sum + entry.item.price * entry.qty,
    0
  );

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

  const sendWhatsAppOrder = () => {
    const lines = [
      `Hola ${SHOP_INFO.name}! Quisiera hacer el siguiente pedido:`,
      '',
      ...cartEntries.map(
        ({ item, qty }) =>
          `• ${qty}x ${item.name} (${formatCLP(item.price * qty)})`
      ),
      '',
      `*Total estimado: ${formatCLP(totalPrice)}*`,
    ];
    const url = `https://wa.me/${SHOP_INFO.whatsappNumber}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      id="carta"
      className="relative z-10 border-t border-[#d4a353]/20 bg-[#0b0806] py-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-5xl">
        {/* Editorial Header */}
        <div className="mb-14 flex flex-col gap-6 border-b border-[#d4a353]/20 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#d4a353]">
              Carta de la Casa
            </p>
            <h2 className="mt-2 font-display text-5xl font-semibold italic text-[#f5ede1] sm:text-6xl">
              La Carta
            </h2>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89882]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar en la carta..."
              className="w-full border-b border-[#d4a353]/35 bg-transparent py-2 pl-7 pr-7 text-sm text-[#f5ede1] placeholder:text-[#7c6d5c] focus:border-[#d4a353] focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-[#a89882] hover:text-[#f5ede1]"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Minimal Editorial Category Tabs */}
        {!searchQuery && (
          <div className="mb-12 flex gap-6 overflow-x-auto border-b border-[#d4a353]/15 pb-3">
            {MENU_CATEGORIES.map((cat) => {
              const isActive = cat.id === activeCategory;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`relative shrink-0 pb-2 text-xs font-semibold uppercase tracking-[0.2em] transition-colors ${
                    isActive
                      ? 'text-[#d4a353]'
                      : 'text-[#8c7d6b] hover:text-[#f5ede1]'
                  }`}
                >
                  {cat.label}
                  {isActive && (
                    <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#d4a353]" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Section Subtitle */}
        {!searchQuery && currentCategoryInfo && (
          <div className="mb-8 flex items-baseline justify-between">
            <h3 className="font-display text-3xl font-semibold text-[#f5ede1]">
              {currentCategoryInfo.label}
            </h3>
            <p className="text-xs uppercase tracking-[0.2em] text-[#a89882]">
              {currentCategoryInfo.subtitle}
            </p>
          </div>
        )}

        {/* Editorial 2-Column Printed Menu Layout */}
        <div className="grid gap-x-14 gap-y-7 md:grid-cols-2">
          {filteredItems.map((item) => {
            const qty = cart[item.id]?.qty ?? 0;
            return (
              <div
                key={item.id}
                className="group flex flex-col justify-between border-b border-[#d4a353]/12 pb-5"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2.5">
                    <h4 className="font-display text-2xl font-medium text-[#f5ede1] transition-colors group-hover:text-[#e5b869]">
                      {item.name}
                    </h4>
                    {item.badge && (
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d4a353]">
                        · {item.badge}
                      </span>
                    )}
                  </div>
                  <div className="hidden flex-1 border-b border-dotted border-[#d4a353]/25 sm:block" />
                  <span className="shrink-0 font-display text-2xl font-semibold text-[#d4a353]">
                    {formatCLP(item.price)}
                  </span>
                </div>

                <div className="mt-2 flex items-end justify-between gap-4">
                  <p className="text-xs leading-relaxed text-[#9e8f7c]">
                    {item.description ?? 'Preparado al momento en Donde Galindo.'}
                  </p>

                  {qty === 0 ? (
                    <button
                      onClick={() => addToCart(item)}
                      className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d4a353] opacity-80 transition-opacity hover:opacity-100"
                    >
                      + Pedir
                    </button>
                  ) : (
                    <div className="inline-flex shrink-0 items-center gap-2 border border-[#d4a353]/40 px-2 py-0.5">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-[#f5ede1] hover:text-[#d4a353]"
                        aria-label="Quitar uno"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-4 text-center text-xs font-bold text-[#f5ede1]">
                        {qty}
                      </span>
                      <button
                        onClick={() => addToCart(item)}
                        className="text-[#d4a353] hover:text-[#f5ede1]"
                        aria-label="Agregar otro"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="py-12 text-center text-sm text-[#a89882]">
            No encontramos resultados para "{searchQuery}".
          </div>
        )}
      </div>

      {/* Floating Cart Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-6 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
          <button
            onClick={() => setCartOpen(true)}
            className="flex w-full items-center justify-between border border-[#f5ede1]/20 bg-[#d4a353] px-6 py-4 text-[#0b0806] shadow-2xl shadow-black/80 transition-transform hover:scale-[1.01]"
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-[0.18em]">
                Ver pedido ({totalItems})
              </span>
            </div>
            <span className="font-display text-xl font-bold">
              {formatCLP(totalPrice)}
            </span>
          </button>
        </div>
      )}

      {/* Cart Modal */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md border border-[#d4a353]/35 bg-[#120e0a] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#d4a353]/20 pb-4">
              <div>
                <h3 className="font-display text-3xl font-semibold text-[#f5ede1]">
                  Tu Pedido
                </h3>
                <p className="text-xs text-[#9e8f7c]">
                  Directo al WhatsApp de {SHOP_INFO.name}
                </p>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="p-2 text-[#a89882] hover:text-[#f5ede1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="my-5 max-h-64 space-y-3 overflow-y-auto pr-1">
              {cartEntries.map(({ item, qty }) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 border-b border-[#d4a353]/10 pb-3"
                >
                  <div>
                    <p className="font-display text-lg text-[#f5ede1]">{item.name}</p>
                    <p className="text-xs text-[#d4a353]">
                      {formatCLP(item.price * qty)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 border border-[#d4a353]/30 px-2 py-1">
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-[#f5ede1]"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center text-xs font-bold">{qty}</span>
                    <button
                      onClick={() => addToCart(item)}
                      className="text-[#d4a353]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <div className="mb-5 flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-[0.2em] text-[#a89882]">
                  Total estimado
                </span>
                <span className="font-display text-3xl font-bold text-[#d4a353]">
                  {formatCLP(totalPrice)}
                </span>
              </div>
              <button
                onClick={sendWhatsAppOrder}
                className="flex w-full items-center justify-center gap-2 bg-[#25D366] py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#081a0e] transition-opacity hover:opacity-90"
              >
                <MessageCircle className="h-4 w-4" />
                Enviar pedido por WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
