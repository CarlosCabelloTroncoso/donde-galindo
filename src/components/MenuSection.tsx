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
      className="relative z-10 border-t border-[#E6DACB] bg-[#FAF6F0] py-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-5xl">
        {/* Centered Boutique Header */}
        <div className="mb-14 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#6E7F6B]">
            Nuestra Propuesta Gastronómica
          </p>
          <h2 className="mt-3 font-display text-5xl font-medium italic text-[#2C221E] sm:text-6xl">
            La Carta
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#6F6259]">
            Heladería artesanal en {SHOP_INFO.coneBrand} y cocina chilena preparada
            al momento. Selecciona tus favoritos y envía tu pedido directo por WhatsApp.
          </p>

          {/* Search */}
          <div className="relative mx-auto mt-7 max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8B7E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar sabor, plato o jugo..."
              className="w-full rounded-full border border-[#DFD2C2] bg-white py-2.5 pl-11 pr-10 text-sm text-[#2C221E] placeholder:text-[#9B8B7E] focus:border-[#B58952] focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9B8B7E] hover:text-[#2C221E]"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        {!searchQuery && (
          <div className="mb-12 flex flex-wrap justify-center gap-2">
            {MENU_CATEGORIES.map((cat) => {
              const isActive = cat.id === activeCategory;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-all ${
                    isActive
                      ? 'bg-[#2C221E] text-[#FAF6F0] shadow-md'
                      : 'border border-[#DFD2C2] bg-white/80 text-[#6F6259] hover:border-[#B58952] hover:text-[#2C221E]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Active Category Heading */}
        {!searchQuery && currentCategoryInfo && (
          <div className="mb-8 flex flex-col items-center justify-between gap-1 border-b border-[#E6DACB] pb-4 sm:flex-row">
            <h3 className="font-display text-3xl font-semibold text-[#2C221E]">
              {currentCategoryInfo.label}
            </h3>
            <p className="text-xs uppercase tracking-[0.2em] text-[#6E7F6B]">
              {currentCategoryInfo.subtitle}
            </p>
          </div>
        )}

        {/* Boutique 2-Column Menu */}
        <div className="grid gap-x-12 gap-y-6 md:grid-cols-2">
          {filteredItems.map((item) => {
            const qty = cart[item.id]?.qty ?? 0;
            return (
              <div
                key={item.id}
                className="group flex flex-col justify-between border-b border-[#E6DACB] pb-5"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <h4 className="font-display text-2xl font-medium text-[#2C221E] transition-colors group-hover:text-[#B58952]">
                      {item.name}
                    </h4>
                    {item.badge && (
                      <span className="rounded-full bg-[#6E7F6B]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#52634F]">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <div className="hidden flex-1 border-b border-dotted border-[#D4C3AE] sm:block" />
                  <span className="shrink-0 font-display text-2xl font-semibold text-[#B58952]">
                    {formatCLP(item.price)}
                  </span>
                </div>

                <div className="mt-2 flex items-end justify-between gap-4">
                  <p className="text-xs leading-relaxed text-[#7A6D63]">
                    {item.description ?? 'Preparado al momento en Donde Galindo.'}
                  </p>

                  {qty === 0 ? (
                    <button
                      onClick={() => addToCart(item)}
                      className="shrink-0 rounded-full border border-[#DFD2C2] bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2C221E] transition-colors hover:border-[#2C221E] hover:bg-[#2C221E] hover:text-[#FAF6F0]"
                    >
                      + Agregar
                    </button>
                  ) : (
                    <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#2C221E] bg-white px-2.5 py-1">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-[#2C221E] hover:text-[#B58952]"
                        aria-label="Quitar uno"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-4 text-center text-xs font-bold text-[#2C221E]">
                        {qty}
                      </span>
                      <button
                        onClick={() => addToCart(item)}
                        className="text-[#2C221E] hover:text-[#B58952]"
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
          <div className="py-12 text-center text-sm text-[#7A6D63]">
            No encontramos resultados para "{searchQuery}".
          </div>
        )}
      </div>

      {/* Floating Cart Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-6 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
          <button
            onClick={() => setCartOpen(true)}
            className="flex w-full items-center justify-between rounded-full bg-[#2C221E] px-6 py-4 text-[#FAF6F0] shadow-2xl shadow-[#2C221E]/30 transition-transform hover:scale-[1.01]"
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="h-4 w-4 text-[#D8B27C]" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                Ver pedido ({totalItems})
              </span>
            </div>
            <span className="font-display text-xl font-semibold text-[#D8B27C]">
              {formatCLP(totalPrice)}
            </span>
          </button>
        </div>
      )}

      {/* Cart Modal */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#2C221E]/50 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md rounded-3xl border border-[#E6DACB] bg-[#FAF6F0] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6DACB] pb-4">
              <div>
                <h3 className="font-display text-3xl font-semibold text-[#2C221E]">
                  Tu Pedido
                </h3>
                <p className="text-xs text-[#7A6D63]">
                  Directo al WhatsApp de {SHOP_INFO.name}
                </p>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-full p-2 text-[#7A6D63] hover:bg-[#EFE6DA] hover:text-[#2C221E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="my-5 max-h-64 space-y-3 overflow-y-auto pr-1">
              {cartEntries.map(({ item, qty }) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 border-b border-[#E6DACB]/70 pb-3"
                >
                  <div>
                    <p className="font-display text-lg font-medium text-[#2C221E]">
                      {item.name}
                    </p>
                    <p className="text-xs font-semibold text-[#B58952]">
                      {formatCLP(item.price * qty)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 rounded-full border border-[#DFD2C2] bg-white px-2.5 py-1">
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-[#2C221E]"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center text-xs font-bold">{qty}</span>
                    <button
                      onClick={() => addToCart(item)}
                      className="text-[#2C221E]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <div className="mb-5 flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-[0.2em] text-[#7A6D63]">
                  Total estimado
                </span>
                <span className="font-display text-3xl font-bold text-[#2C221E]">
                  {formatCLP(totalPrice)}
                </span>
              </div>
              <button
                onClick={sendWhatsAppOrder}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#082112] transition-opacity hover:opacity-90"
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
