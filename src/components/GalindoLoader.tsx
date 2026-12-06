import { useEffect, useState } from 'react';

export function GalindoLoader() {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const duration = 1250;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Smooth ease-out curve so the fill feels silky and fluid
      const eased = 1 - Math.pow(1 - t, 2.2);
      const pct = Math.round(eased * 100);
      setProgress(pct);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setExiting(true), 120);
        setTimeout(() => setDone(true), 780);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  if (done) return null;

  // Clean ice-cream cone silhouette path (swirl top + tapered waffle cone)
  const coneSilhouettePath =
    'M100 18 C114 18 122 28 118 39 C134 42 144 55 140 69 C153 74 160 88 154 102 C151 110 143 115 134 116 L104 236 C102.5 241 97.5 241 96 236 L66 116 C57 115 49 110 46 102 C40 88 47 74 60 69 C56 55 66 42 82 39 C78 28 86 18 100 18 Z';

  // Liquid fill Y coordinate inside viewBox (242 bottom -> 16 top)
  const fillY = 242 - (progress / 100) * 226;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#d81560] px-6 py-8 text-[#f8efdd] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:px-10 ${
        exiting ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      {/* Top Bar */}
      <div className="flex w-full max-w-[1440px] items-center justify-between">
        <span className="font-mono-label text-[11px] text-[#f8efdd]/85">
          DONDE GALINDO
        </span>
        <span className="font-mono-label text-[11px] text-[#ffb000]">
          BARQUILLOS SAN FRANCISCO
        </span>
      </div>

      {/* Center Minimalist Cone Silhouette Filling Smoothly */}
      <div className="flex flex-col items-center">
        <div className="h-56 w-44 sm:h-64 sm:w-52">
          <svg
            viewBox="0 0 200 256"
            className="h-full w-full"
            aria-label="Cargando Donde Galindo"
          >
            <defs>
              <clipPath id="galindo-cone-clip">
                <path d={coneSilhouettePath} />
              </clipPath>
            </defs>

            {/* Empty silhouette track */}
            <path
              d={coneSilhouettePath}
              fill="rgba(248, 239, 221, 0.14)"
              stroke="#f8efdd"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            {/* Smoothly rising cream/gold fill clipped to silhouette */}
            <g clipPath="url(#galindo-cone-clip)">
              <rect
                x="0"
                y={fillY}
                width="200"
                height="260"
                fill="#f8efdd"
              />
              {/* Subtle golden rim line */}
              <rect
                x="0"
                y={fillY}
                width="200"
                height="6"
                fill="#ffb000"
              />
            </g>

            {/* Crisp outer outline on top */}
            <path
              d={coneSilhouettePath}
              fill="none"
              stroke="#f8efdd"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p className="font-display mt-5 text-3xl uppercase tracking-tight text-[#f8efdd] sm:text-4xl">
          GALINDO
        </p>
      </div>

      {/* Bottom Counter */}
      <div className="flex w-full max-w-[1440px] items-end justify-between">
        <span className="font-script text-3xl text-[#ffb000]">
          sirviendo...
        </span>
        <span className="font-display text-5xl text-[#f8efdd] sm:text-6xl">
          {String(progress).padStart(2, '0')}%
        </span>
      </div>
    </div>
  );
}
