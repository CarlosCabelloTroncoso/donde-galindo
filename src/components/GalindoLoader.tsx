import { useEffect, useState } from 'react';

export function GalindoLoader() {
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setExiting(true), 820);
    const t2 = setTimeout(() => setDone(true), 1380);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (done) return null;

  const coneSilhouettePath =
    'M100 18 C114 18 122 28 118 39 C134 42 144 55 140 69 C153 74 160 88 154 102 C151 110 143 115 134 116 L104 236 C102.5 241 97.5 241 96 236 L66 116 C57 115 49 110 46 102 C40 88 47 74 60 69 C56 55 66 42 82 39 C78 28 86 18 100 18 Z';

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#d81560] px-6 text-[#f8efdd] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
        exiting ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="flex flex-col items-center">
        <div className="h-52 w-40 sm:h-60 sm:w-48">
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

            {/* Empty silhouette */}
            <path
              d={coneSilhouettePath}
              fill="rgba(248, 239, 221, 0.14)"
              stroke="#f8efdd"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            {/* Pure GPU-composited rising fill (zero React re-renders) */}
            <g clipPath="url(#galindo-cone-clip)">
              <g className="animate-cone-fill">
                <rect x="0" y="0" width="200" height="256" fill="#f8efdd" />
                <rect x="0" y="0" width="200" height="8" fill="#ffb000" />
              </g>
            </g>

            {/* Crisp outline */}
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
        <p className="font-script -mt-1 text-2xl text-[#ffb000]">
          gelatería artesanal.
        </p>
      </div>
    </div>
  );
}
