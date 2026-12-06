import { useEffect, useState } from 'react';

export function GalindoLoader() {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const duration = 1650; // snappy ~1.65s build animation
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);

      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setExiting(true), 180);
        setTimeout(() => setDone(true), 880);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  if (done) return null;

  const showCone = progress >= 8;
  const showScoop1 = progress >= 28;
  const showScoop2 = progress >= 56;
  const showScoop3 = progress >= 80;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#1a1220] px-6 py-10 text-[#f8efdd] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        exiting ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      {/* Top eyebrow */}
      <div className="flex w-full max-w-[1440px] items-center justify-between">
        <span className="font-mono-label text-[11px] text-[#f8efdd]/75">
          DONDE GALINDO · GELATERÍA ARTESANAL
        </span>
        <span className="font-mono-label text-[11px] text-[#ffb000]">
          BARQUILLOS SAN FRANCISCO
        </span>
      </div>

      {/* Center Animated Ice Cream Building */}
      <div className="flex flex-col items-center">
        <div className="relative flex h-64 w-52 items-center justify-center">
          <svg
            viewBox="0 0 200 260"
            className="h-full w-full overflow-visible"
            aria-label="Armando helado Donde Galindo"
          >
            {/* Wafer roll garnish (appears with Scoop 3) */}
            <g
              style={{
                opacity: showScoop3 ? 1 : 0,
                transform: showScoop3 ? 'translateY(0px) rotate(18deg)' : 'translateY(-40px) rotate(0deg)',
                transformOrigin: '130px 55px',
                transition: 'all 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <rect x="122" y="18" width="14" height="58" rx="6" fill="#d9964a" stroke="#1a1220" strokeWidth="3" />
              <line x1="124" y1="30" x2="134" y2="38" stroke="#8a5018" strokeWidth="2.5" />
              <line x1="124" y1="45" x2="134" y2="53" stroke="#8a5018" strokeWidth="2.5" />
            </g>

            {/* Scoop 3: Chocolate (top) */}
            <g
              style={{
                opacity: showScoop3 ? 1 : 0,
                transform: showScoop3 ? 'translateY(0px) scale(1)' : 'translateY(-55px) scale(0.7)',
                transformOrigin: '100px 68px',
                transition: 'all 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <circle cx="100" cy="64" r="31" fill="#5c321d" stroke="#1a1220" strokeWidth="4" />
              <path d="M84 52 Q92 44 104 47" fill="none" stroke="#8c5436" strokeWidth="4" strokeLinecap="round" />
            </g>

            {/* Scoop 2: Frambuesa (middle) */}
            <g
              style={{
                opacity: showScoop2 ? 1 : 0,
                transform: showScoop2 ? 'translateY(0px) scale(1)' : 'translateY(-55px) scale(0.7)',
                transformOrigin: '100px 104px',
                transition: 'all 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <circle cx="100" cy="102" r="35" fill="#d81560" stroke="#1a1220" strokeWidth="4" />
              <path d="M80 90 Q90 80 105 84" fill="none" stroke="#f5699b" strokeWidth="4" strokeLinecap="round" />
            </g>

            {/* Scoop 1: Vainilla / Crema (base) */}
            <g
              style={{
                opacity: showScoop1 ? 1 : 0,
                transform: showScoop1 ? 'translateY(0px) scale(1)' : 'translateY(-48px) scale(0.7)',
                transformOrigin: '100px 142px',
                transition: 'all 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <circle cx="100" cy="140" r="38" fill="#f8efdd" stroke="#1a1220" strokeWidth="4" />
              <circle cx="72" cy="154" r="12" fill="#f8efdd" stroke="#1a1220" strokeWidth="4" />
              <circle cx="128" cy="154" r="12" fill="#f8efdd" stroke="#1a1220" strokeWidth="4" />
            </g>

            {/* Barquillo San Francisco (Waffle Cone) */}
            <g
              style={{
                opacity: showCone ? 1 : 0,
                transform: showCone ? 'translateY(0px)' : 'translateY(36px)',
                transition: 'all 380ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <path
                d="M64 156 L136 156 L100 248 Z"
                fill="#d49147"
                stroke="#1a1220"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              {/* Waffle crosshatch */}
              <line x1="76" y1="158" x2="112" y2="216" stroke="#8a5018" strokeWidth="2.5" />
              <line x1="94" y1="158" x2="120" y2="198" stroke="#8a5018" strokeWidth="2.5" />
              <line x1="124" y1="158" x2="88" y2="216" stroke="#8a5018" strokeWidth="2.5" />
              <line x1="106" y1="158" x2="80" y2="198" stroke="#8a5018" strokeWidth="2.5" />
              <rect x="60" y="150" width="80" height="12" rx="6" fill="#e2a65c" stroke="#1a1220" strokeWidth="3.5" />
            </g>
          </svg>
        </div>

        <p className="font-display mt-4 text-3xl uppercase tracking-tight text-[#f8efdd] sm:text-4xl">
          GALINDO
        </p>
        <p className="font-script -mt-1 text-2xl text-[#ffb000]">
          {progress < 30
            ? 'horneando el barquillo...'
            : progress < 60
            ? 'sirviendo vainilla...'
            : progress < 85
            ? 'agregando frambuesa...'
            : 'listo para disfrutar.'}
        </p>
      </div>

      {/* Bottom Progress Bar + Percentage (Chispa style) */}
      <div className="w-full max-w-md">
        <div className="mb-2 flex items-baseline justify-between">
          <span className="font-mono-label text-[11px] text-[#f8efdd]/70">
            PREPARANDO TU CONO
          </span>
          <span className="font-display text-2xl text-[#ffb000]">{progress}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f8efdd]/15">
          <div
            className="h-full rounded-full bg-[#ffb000] transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
