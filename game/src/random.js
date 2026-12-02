// A small seeded random source: the same seed gives the same weather, the same market drift and
// the same screenshots. mulberry32 over a 32-bit seed, wrapped so a call always returns 0 <= x < 1.

export function createRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** The next whole number from 0 up to but not including `count`. */
  next.int = (count) => Math.floor(next() * count);
  /** True one time in `count`. */
  next.chance = (count) => next() * count < 1;
  /** Pick one item of an array. */
  next.pick = (list) => list[Math.floor(next() * list.length)];
  return next;
}
