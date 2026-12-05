import { Instagram, Facebook, MessageCircle } from 'lucide-react';
import { SHOP_INFO } from '../data/menu';

export function SiguenosSection() {
  const whatsappUrl = `https://wa.me/${SHOP_INFO.whatsappNumber}?text=${encodeURIComponent(
    `Hola ${SHOP_INFO.name}! Les escribo desde su página web.`
  )}`;

  return (
    <section
      id="siguenos"
      className="border-t border-[#E5EBF2] bg-white py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-5xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#C88A3B]">
          Comunidad
        </p>
        <h2 className="mt-2 font-display text-4xl font-semibold text-[#1B365D] sm:text-5xl">
          Síguenos en
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-[#5A6B82]">
          Entérate de los sabores del día, novedades de la cocina y promociones de{' '}
          {SHOP_INFO.name}.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center rounded-2xl border border-[#DCE4EE] bg-[#F8FAFC] p-7 transition-all hover:-translate-y-1 hover:border-[#1B365D] hover:bg-white hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1B365D] text-white transition-colors group-hover:bg-[#C88A3B]">
              <Instagram className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#1B365D]">Instagram</h3>
            <p className="mt-1 text-xs text-[#5A6B82]">@dondegalindo</p>
          </a>

          <a
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center rounded-2xl border border-[#DCE4EE] bg-[#F8FAFC] p-7 transition-all hover:-translate-y-1 hover:border-[#1B365D] hover:bg-white hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1B365D] text-white transition-colors group-hover:bg-[#C88A3B]">
              <Facebook className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#1B365D]">Facebook</h3>
            <p className="mt-1 text-xs text-[#5A6B82]">Donde Galindo</p>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center rounded-2xl border border-[#DCE4EE] bg-[#F8FAFC] p-7 transition-all hover:-translate-y-1 hover:border-[#25D366] hover:bg-white hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#1B365D]">WhatsApp</h3>
            <p className="mt-1 text-xs text-[#5A6B82]">Escríbenos directo</p>
          </a>
        </div>
      </div>
    </section>
  );
}
