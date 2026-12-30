const WIDTH = 320;
const HEIGHT = 190;
const COUNT = 26;
const STEP = WIDTH / COUNT;

const CANDLES = Array.from({ length: COUNT }, (_, index) => {
  const base = 118 - index * 2.1 + Math.sin(index * 0.9) * 14 + Math.cos(index * 2.3) * 5;
  const next = 118 - (index + 1) * 2.1 + Math.sin((index + 1) * 0.9) * 14 + Math.cos((index + 1) * 2.3) * 5;
  const top = Math.min(base, next);
  const bottom = Math.max(base, next);
  return { x: index * STEP + STEP / 2, open: base, close: next, high: top - 4 - (index % 3) * 2, low: bottom + 3 + (index % 4) * 1.5 };
});

const ENTRY_INDEX = 12;
const ENTRY = CANDLES[ENTRY_INDEX].close;
const TARGET = ENTRY - 46;
const STOP = ENTRY + 23;
const BOX_LEFT = CANDLES[ENTRY_INDEX].x;
const BOX_RIGHT = CANDLES[COUNT - 1].x + STEP / 2;
const LAST = CANDLES[COUNT - 1];

export function PreviewChart() {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" role="img" aria-label="Illustration of a candlestick chart with a long position whose shaded area grows toward its target">
      {[38, 76, 114, 152].map((y) => (
        <line key={y} x1="0" x2={WIDTH} y1={y} y2={y} className="stroke-border" strokeWidth="1" />
      ))}
      <rect x={BOX_LEFT} y={TARGET} width={BOX_RIGHT - BOX_LEFT} height={ENTRY - TARGET} className="fill-accent/12" />
      <rect x={BOX_LEFT} y={ENTRY} width={BOX_RIGHT - BOX_LEFT} height={STOP - ENTRY} className="fill-danger/12" />
      <rect x={BOX_LEFT} y={LAST.close} width={LAST.x - BOX_LEFT} height={ENTRY - LAST.close} className="fill-accent/30" />
      <line x1={BOX_LEFT} x2={BOX_RIGHT} y1={ENTRY} y2={ENTRY} className="stroke-fg-subtle" strokeWidth="1" />
      <line x1={BOX_LEFT} x2={LAST.x} y1={ENTRY} y2={LAST.close} className="stroke-accent" strokeWidth="1" strokeDasharray="3 3" />
      {CANDLES.map((candle) => {
        const bull = candle.close < candle.open;
        return (
          <g key={candle.x}>
            <line x1={candle.x} x2={candle.x} y1={candle.high} y2={candle.low} className="stroke-fg-subtle/70" strokeWidth="1" />
            <rect
              x={candle.x - STEP * 0.3}
              y={Math.min(candle.open, candle.close)}
              width={STEP * 0.6}
              height={Math.max(1.5, Math.abs(candle.close - candle.open))}
              rx="1"
              className={bull ? "fill-accent" : "fill-fg/75"}
            />
          </g>
        );
      })}
      <line x1="0" x2={WIDTH} y1={LAST.close} y2={LAST.close} className="stroke-accent/60" strokeWidth="1" strokeDasharray="2 3" />
    </svg>
  );
}
