import { Clock, MapPin, Navigation } from 'lucide-react';
import { SHOP_INFO } from '../data/menu';

const GOOGLE_MAPS_URL = 'https://share.google/oyM2kPDKGUhSfeERl';

export function DondeEstamosSection() {
  return (
    <section
      id="donde-estamos"
      className="border-t border-[#E5EBF2] bg-[#F5F8FB] py-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#C88A3B]">
            Visítanos
          </p>
          <h2 className="mt-2 font-display text-4xl font-semibold text-[#1B365D] sm:text-5xl">
            Dónde Estamos
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#5A6B82]">
            Ven a disfrutar nuestros helados en {SHOP_INFO.coneBrand} y toda nuestra
            carta de cocina chilena en un ambiente familiar y acogedor.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Info Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#DCE4EE] bg-white p-8 shadow-sm lg:col-span-5">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1B365D]/10 text-[#1B365D]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1B365D]">
                    Local {SHOP_INFO.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#5A6B82]">
                    Gelatería Artesanal & Restaurante
                  </p>
                  <p className="mt-1 text-xs text-[#7D8DA3]">
                    {SHOP_INFO.coneBrand} · Simple $1.500 · Doble $2.000 · Triple $3.500
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 border-t border-[#EDF1F7] pt-6">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C88A3B]/15 text-[#C88A3B]">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1B365D]">
                    Horarios de Atención
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#1B365D]">
                    Lunes, Miércoles a Domingo: {SHOP_INFO.hoursWeekday}
                  </p>
                  <span className="mt-2 inline-block rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                    {SHOP_INFO.closedDay}
                  </span>
                </div>
              </div>
            </div>

            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B365D] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#132744]"
            >
              <Navigation className="h-4 w-4" />
              Cómo llegar en Google Maps
            </a>
          </div>

          {/* Visual Location Highlight */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#DCE4EE] bg-[#1B365D] p-10 text-center text-white shadow-sm lg:col-span-7">
            <MapPin className="h-12 w-12 text-[#E3B26B]" />
            <h3 className="mt-4 font-display text-3xl font-semibold">
              ¡Te esperamos en {SHOP_INFO.name}!
            </h3>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#CBD6E6]">
              Haz clic en el botón para abrir la ruta directa en Google Maps desde tu
              celular y llegar sin complicaciones.
            </p>
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-[#1B365D] transition-transform hover:scale-[1.02]"
            >
              <MapPin className="h-4 w-4 text-[#C88A3B]" />
              Abrir ubicación en Google Maps
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
