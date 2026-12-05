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
    <section id="carta" className="relative z-10 border-t border-[#d4a353]/20 bg-[#0e0b09] py-20 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#d4a353]">
              Carta Digital Interactiva
            </p>
            <h2 className="mt-2 text-4xl font-semibold text-[#f5ede1] sm:text-5xl">
              Nuestra Carta
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#c7b9a6]">
              Desde nuestros helados en {SHOP_INFO.coneBrand} hasta nuestras
              especialidades de cocina chilena. Arma tu pedido y envíalo directo por
              WhatsApp.
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89882]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar sabor, plato o jugo..."
              className="w-full rounded-full border border-[#d4a353]/30 bg-[#17120e] py-2.5 pl-10 pr-9 text-sm text-[#f5ede1] placeholder:text-[#8c7d6b] focus:border-[#d4a353] focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a89882] hover:text-[#f5ede1]"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        {!searchQuery && (
          <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
            {MENU_CATEGORIES.map((cat) => {
              const isActive = cat.id === activeCategory;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#d4a353] text-[#0e0b09] shadow-lg shadow-[#d4a353]/20'
                      : 'border border-[#d4a353]/25 bg-[#17120e] text-[#d9ccb9] hover:border-[#d4a353]/60'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Active category subtitle */}
        {!searchQuery && currentCategoryInfo && (
          <div className="mb-6 flex items-center justify-between border-b border-[#d4a353]/15 pb-3">
            <div>
              <h3 className="text-2xl font-semibold text-[#f5ede1]">
                {currentCategoryInfo.label}
              </h3>
              <p className="text-xs text-[#a89882]">{currentCategoryInfo.subtitle}</p>
            </div>
            <span className="text-xs text-[#a89882]">
              {filteredItems.length} opciones
            </span>
          </div>
        )}

        {/* Menu Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const qty = cart[item.id]?.qty ?? 0;
            return (
              <div
                key={item.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#d4a353]/15 bg-[#16110d] p-5 transition-all hover:border-[#d4a353]/45 hover:bg-[#1c1611]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="font-semibold text-[#f5ede1] group-hover:text-[#f0c97d] transition-colors">
                      {item.name}
                    </h4>
                    <span className="shrink-0 rounded-lg bg-[#d4a353]/15 px-2.5 py-1 text-sm font-bold text-[#e5b869]">
                      {formatCLP(item.price)}
                    </span>
                  </div>
                  {item.badge && (
                    <span className="mt-2 inline-block rounded-full border border-[#d4a353]/35 bg-[#d4a353]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#e5b869]">
                      {item.badge}
                    </span>
                  )}
                  {item.description && (
                    <p className="mt-2.5 text-xs leading-relaxed text-[#b2a38f]">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-end border-t border-[#d4a353]/10 pt-3">
                  {qty === 0 ? (
                    <button
                      onClick={() => addToCart(item)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a353]/35 px-3.5 py-1.5 text-xs font-medium text-[#e5b869] transition-colors hover:bg-[#d4a353] hover:text-[#0e0b09]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Agregar al pedido
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#d4a353]/15 p-1">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1f1812] text-[#f5ede1] hover:bg-[#d4a353] hover:text-[#0e0b09]"
                        aria-label="Quitar uno"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-5 text-center text-xs font-bold text-[#f5ede1]">
                        {qty}
                      </span>
                      <button
                        onClick={() => addToCart(item)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#d4a353] text-[#0e0b09] hover:bg-[#e5b869]"
                        aria-label="Agregar otro"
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

        {filteredItems.length === 0 && (
          <div className="rounded-2xl border border-[#d4a353]/15 bg-[#16110d] py-12 text-center text-sm text-[#a89882]">
            No encontramos resultados para "{searchQuery}".
          </div>
        )}
      </div>

      {/* Floating Cart Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-5 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
          <button
            onClick={() => setCartOpen(true)}
            className="flex w-full items-center justify-between rounded-full bg-[#d4a353] px-5 py-3.5 text-[#0e0b09] shadow-2xl shadow-black/70 transition-transform hover:scale-[1.02]"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5" />
              <span className="text-sm font-bold">
                Ver pedido ({totalItems})
              </span>
            </div>
            <span className="text-sm font-extrabold">{formatCLP(totalPrice)}</span>
          </button>
        </div>
      )}

      {/* Cart Modal */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md rounded-3xl border border-[#d4a353]/30 bg-[#16110d] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#d4a353]/15 pb-4">
              <div>
                <h3 className="text-2xl font-semibold text-[#f5ede1]">Tu Pedido</h3>
                <p className="text-xs text-[#a89882]">
                  Se enviará listo por WhatsApp a {SHOP_INFO.name}
                </p>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-full p-2 text-[#a89882] hover:bg-[#241c15] hover:text-[#f5ede1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="my-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {cartEntries.map(({ item, qty }) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#1e1711] p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[#f5ede1]">{item.name}</p>
                    <p className="text-xs text-[#d4a353]">
                      {formatCLP(item.price * qty)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2a2018] text-[#f5ede1]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-5 text-center text-xs font-bold">{qty}</span>
                    <button
                      onClick={() => addToCart(item)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#d4a353] text-[#0e0b09]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#d4a353]/15 pt-4">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm text-[#c7b9a6]">Total estimado</span>
                <span className="text-xl font-bold text-[#e5b869]">
                  {formatCLP(totalPrice)}
                </span>
              </div>
              <button
                onClick={sendWhatsAppOrder}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 text-sm font-bold text-[#0b1f12] transition-opacity hover:opacity-90"
              >
                <MessageCircle className="h-5 w-5" />
                Enviar pedido por WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
