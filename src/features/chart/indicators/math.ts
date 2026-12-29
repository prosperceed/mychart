export type Series = Array<number | null>;

function firstValidIndex(values: Series): number {
  const index = values.findIndex((value) => value !== null);
  return index === -1 ? values.length : index;
}

export function sma(values: Series, period: number): Series {
  const out: Series = new Array(values.length).fill(null);
  const start = firstValidIndex(values);
  let sum = 0;
  for (let i = start; i < values.length; i += 1) {
    sum += values[i] ?? 0;
    if (i - start >= period) {
      sum -= values[i - period] ?? 0;
    }
    if (i - start >= period - 1) {
      out[i] = sum / period;
    }
  }
  return out;
}

function smoothed(values: Series, period: number, alpha: number): Series {
  const out: Series = new Array(values.length).fill(null);
  const start = firstValidIndex(values);
  const seedIndex = start + period - 1;
  if (seedIndex >= values.length) {
    return out;
  }
  let seed = 0;
  for (let i = start; i <= seedIndex; i += 1) {
    seed += values[i] ?? 0;
  }
  let previous = seed / period;
  out[seedIndex] = previous;
  for (let i = seedIndex + 1; i < values.length; i += 1) {
    previous = alpha * (values[i] ?? 0) + (1 - alpha) * previous;
    out[i] = previous;
  }
  return out;
}

export function ema(values: Series, period: number): Series {
  return smoothed(values, period, 2 / (period + 1));
}

export function rma(values: Series, period: number): Series {
  return smoothed(values, period, 1 / period);
}

export function rollingStdev(values: Series, period: number): Series {
  const means = sma(values, period);
  return values.map((_, i) => {
    const mean = means[i];
    if (mean === null || mean === undefined) {
      return null;
    }
    let squares = 0;
    for (let j = i - period + 1; j <= i; j += 1) {
      squares += ((values[j] ?? 0) - mean) ** 2;
    }
    return Math.sqrt(squares / period);
  });
}

export function rollingExtreme(
  values: number[],
  period: number,
  pick: (a: number, b: number) => number,
): Series {
  return values.map((_, i) => {
    if (i < period - 1) {
      return null;
    }
    let extreme = values[i - period + 1];
    for (let j = i - period + 2; j <= i; j += 1) {
      extreme = pick(extreme, values[j]);
    }
    return extreme;
  });
}
