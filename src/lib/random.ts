export type RandomSource = () => number;

export const createSeededRandom = (seed: number): RandomSource => {
  let t = (seed += 0x6d2b79f5);
  return () => {
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const pick = <T,>(items: T[], random: RandomSource): T => {
  return items[Math.floor(random() * items.length)];
};
