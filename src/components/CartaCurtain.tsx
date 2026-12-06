import { useEffect, useRef, useState } from 'react';

interface CartaCurtainProps {
  active: boolean;
  label: string;
  onMidpoint: () => void;
  onComplete: () => void;
}

const BUBBLES = [
  { left: '8%', size: 18, delay: 0.05 },
  { left: '16%', size: 32, delay: 0.14 },
  { left: '24%', size: 14, delay: 0.22 },
  { left: '33%', size: 26, delay: 0.08 },
  { left: '44%', size: 38, delay: 0.18 },
  { left: '53%', size: 16, delay: 0.02 },
  { left: '62%', size: 28, delay: 0.25 },
  { left: '72%', size: 20, delay: 0.12 },
  { left: '82%', size: 36, delay: 0.2 },
  { left: '91%', size: 15, delay: 0.06 },
];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function buildWavePath(topY: number, bottomY: number, amp: number, phase: number): string {
  const steps = 16;
  let d = `M 0 ${topY.toFixed(2)}`;
  for (let i = 1; i <= steps; i++) {
    const x = (i / steps) * 100;
    const y = topY + Math.sin((i / steps) * Math.PI * 2.5 + phase) * amp;
    d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  d += ` L 100 ${bottomY.toFixed(2)}`;
  for (let i = steps - 1; i >= 0; i--) {
    const x = (i / steps) * 100;
    const y = bottomY + Math.sin((i / steps) * Math.PI * 2.5 + phase + 1.5) * amp;
    d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  d += ' Z';
  return d;
}

export function CartaCurtain({
  active,
  label,
  onMidpoint,
  onComplete,
}: CartaCurtainProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const [wordState, setWordState] = useState<'in' | 'hold' | 'out'>('in');
  const midpointFiredRef = useRef(false);

  useEffect(() => {
    if (!active) return;
    midpointFiredRef.current = false;
    setWordState('in');

    let rafId = 0;
    const start = performance.now();
    const enterDur = 580; // rises from bottom to top
    const holdDur = 260;  // holds briefly while route swaps
    const exitDur = 580;  // bottom edge sweeps up to reveal page
    const totalDur = enterDur + holdDur + exitDur;

    const tick = (now: number) => {
      const elapsed = now - start;
      const phase = (elapsed / totalDur) * 9;

      let topY = -12;
      let bottomY = 112;
      let amp = 0;

      if (elapsed < enterDur) {
        const p = easeInOutCubic(elapsed / enterDur);
        topY = 110 - p * 122; // 110 -> -12
        bottomY = 115;
        amp = Math.sin(p * Math.PI) * 5.5;
        if (elapsed > 220) setWordState('hold');
      } else if (elapsed < enterDur + holdDur) {
        topY = -12;
        bottomY = 115;
        amp = 1.2;
        if (!midpointFiredRef.current) {
          midpointFiredRef.current = true;
          onMidpoint();
        }
      } else if (elapsed < totalDur) {
        if (!midpointFiredRef.current) {
          midpointFiredRef.current = true;
          onMidpoint();
        }
        setWordState('out');
        const p = easeInOutCubic((elapsed - enterDur - holdDur) / exitDur);
        topY = -12;
        bottomY = 112 - p * 126; // 112 -> -14
        amp = Math.sin(p * Math.PI) * 5.5;
      } else {
        onComplete();
        return;
      }

      if (pathRef.current) {
        pathRef.current.setAttribute('d', buildWavePath(topY, bottomY, amp, phase));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, onMidpoint, onComplete]);

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[140] overflow-hidden">
      {/* Liquid Wave SVG Curtain (#ffb000 marigold) */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <path ref={pathRef} d="M 0 110 L 100 110 L 100 115 L 0 115 Z" fill="#ffb000" />
      </svg>

      {/* Fizzing Hollow Bubbles floating upward */}
      <div className="absolute inset-0 overflow-hidden">
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            className="absolute -bottom-14 rounded-full border-2 border-[#1a1220]"
            style={{
              left: b.left,
              width: b.size,
              height: b.size,
              animation: `curtain-fizz 1.25s cubic-bezier(0.3, 0, 0.5, 1) ${b.delay}s forwards`,
            }}
          />
        ))}
      </div>

      {/* Centered Giant Display Word inside clip mask */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="overflow-hidden px-4 py-2">
          <span
            className="font-display block text-[clamp(3.75rem,14vw,14rem)] uppercase leading-none text-[#1a1220] transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transform:
                wordState === 'in'
                  ? 'translateY(115%)'
                  : wordState === 'hold'
                  ? 'translateY(0%)'
                  : 'translateY(-115%)',
            }}
          >
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}
