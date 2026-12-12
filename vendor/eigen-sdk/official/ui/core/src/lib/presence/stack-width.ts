/** How wide a stack of `n` people is (px) at most `max` avatars: room a row leaves for it. */
export const stackWidth = (n: number, max = 3) => 20 + (Math.min(n, max) - 1) * 14 + (n > max ? 14 : 0)
