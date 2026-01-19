import { cn } from "@/lib/utils";

interface GameCanvasProps {
  multiplier: number;
  status: 'waiting' | 'flying' | 'crashed';
  roundId?: number;
  crashPoint?: number | null;
  countdown?: number | null;
}

export const GameCanvas = ({ multiplier, status, roundId, crashPoint, countdown }: GameCanvasProps) => {
  const isFlying = status === 'flying';
  const isCrashed = status === 'crashed';
  const isWaiting = status === 'waiting';

  const baseProgress = Math.max(0, Math.log10(multiplier) / 1.5);
  const curveProgress = Math.min(baseProgress, 0.95);

  const planeX = isCrashed ? 110 : (5 + curveProgress * 90);
  const planeY = isCrashed ? -10 : (90 - curveProgress * 80);

  // CUSTOM BRANDED PLANE SVG
  const BrandedPlane = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 100 60" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Body */}
      <path d="M10 30 Q10 15 40 15 L80 15 Q95 15 95 30 Q95 45 80 45 L40 45 Q10 45 10 30 Z" fill="currentColor" />
      {/* Upper Wing */}
      <path d="M40 15 L50 2 L70 2 L60 15 Z" fill="currentColor" />
      {/* Lower Wing */}
      <path d="M40 45 L50 58 L70 58 L60 45 Z" fill="currentColor" />
      {/* Tail Fin */}
      <path d="M10 30 L0 10 L20 10 L15 30 Z" fill="currentColor" />
      {/* THE PROMINENT "X" ON THE WING */}
      <path d="M52 28 L68 42 M68 28 L52 42" stroke="white" strokeWidth="4" strokeLinecap="round" />
      {/* Propeller Hub */}
      <circle cx="95" cy="30" r="3" fill="white" />
      {/* Propeller Blades (Animated) */}
      <g className="animate-propeller-fast origin-[95px_30px]">
        <path d="M95 15 L95 45" stroke="white" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );

  return (
    <div className="relative w-full h-[300px] md:h-[400px] bg-[#0b0c14] overflow-hidden font-sans">
      {/* 1. SUNBURST BACKGROUND */}
      {isWaiting && (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200%] h-[200%] opacity-20 animate-sunburst"
            style={{
              background: 'repeating-conic-gradient(from 0deg, #1a2a44 0deg 5deg, transparent 5deg 10deg)'
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(11,12,20,1)_80%)]" />
        </div>
      )}



      {/* 3. GAMEPLAY ELEMENTS */}
      {!isWaiting && (
        <div className="absolute inset-0 z-20">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="curveFill" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#ec1c24" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#ec1c24" stopOpacity="0.05" />
              </linearGradient>
            </defs>

            {multiplier > 1 && (
              <path
                d={`M 0 100 Q 20 100, ${planeX} ${planeY} L ${planeX} 100 L 0 100 Z`}
                fill="url(#curveFill)"
                className=""
              />
            )}

            {multiplier > 1 && (
              <path
                d={`M 0 100 Q 20 100, ${planeX} ${planeY}`}
                fill="none"
                stroke="#ec1c24"
                strokeWidth="2.5"
                className="drop-shadow-[0_0_15px_rgba(236,28,36,1)]"
              />
            )}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center z-50 pointer-events-none gap-2 -translate-y-12">
            {isCrashed && (
              <div className="flex items-center gap-2 animate-in fade-in zoom-in duration-500">
                <span className="text-2xl">✈️</span>
                <span className="text-xl md:text-2xl font-black text-[#ec1c24] uppercase tracking-wider">
                  FLEW AWAY
                </span>
                <span className="text-2xl">✈️</span>
              </div>
            )}
            <div className={cn(
              "text-6xl md:text-[120px] font-black transition-all text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.4)]",
              isCrashed && "text-[#ec1c24]"
            )}>
              {isCrashed && crashPoint ? crashPoint.toFixed(2) : multiplier.toFixed(2)}x
            </div>
          </div>
        </div>
      )}

      {/* 4. WAITING SCREEN */}
      {isWaiting && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-red-600/20 blur-2xl rounded-full scale-150" />
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="animate-propeller text-[#ec1c24]">
              <path d="M12 12L12 2C12 2 15 5 15 8C15 11 12 12 12 12Z" fill="currentColor" />
              <path d="M12 12L22 12C22 12 19 15 16 15C13 15 12 12 12 12Z" fill="currentColor" />
              <path d="M12 12L12 22C12 22 9 19 9 16C9 13 12 12 12 12Z" fill="currentColor" />
              <path d="M12 12L2 12C2 12 5 9 8 9C11 9 12 12 12 12Z" fill="currentColor" />
              <circle cx="12" cy="12" r="1.5" fill="white" />
              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="0.5" />
            </svg>
          </div>
          <h2 className="text-xl md:text-3xl font-black text-white uppercase tracking-[0.1em] text-center drop-shadow-lg">
            WAITING FOR NEXT ROUND...
          </h2>
        </div>
      )}




      {/* 7. FLYING PLANE */}
      <div
        className="absolute transition-all duration-100 ease-out z-30"
        style={{
          left: `${planeX}%`,
          top: `${planeY}%`,
          // IMPORTANT: Disable transition during flight because we are updating position at 60fps via React state.
          // Transition fights the updates and makes it look stuck.
          transition: isCrashed ? 'all 1s ease-in' : 'none',
          transform: `translate(-50%, -50%) rotate(${isCrashed ? '-45deg' : '-15deg'})`,
          opacity: (isFlying || isCrashed) ? 1 : 0
        }}
      >
        <div className="relative">
          <div className="absolute inset-0 blur-xl bg-red-600/40 scale-150 animate-pulse" />
          <BrandedPlane className="w-16 h-10 text-[#ec1c24] drop-shadow-[0_0_15px_rgba(236,28,36,1)]" />
        </div>
      </div>
    </div>
  );
};
