/** AI cost and tokens in words, kit-safe (no kernel types); usage.ts re-exports them. */

/** USD the way the app shows AI cost: cents, or four places below one cent. */
export function formatAiUsd(usd: number): string {
  if (!Number.isFinite(usd) || usd < 0) throw new Error(`An AI cost must be a non-negative number, got ${usd}`)
  if (usd === 0) return '$0.00'
  if (usd < 0.0001) return '<$0.0001'
  return usd < 0.01 ? `$${usd.toFixed(4)}` : `$${usd.toFixed(2)}`
}

/** Tokens briefly: 850 tokens · 1.2k tokens · 3.4M tokens. */
export function formatTokens(tokens: number): string {
  const short = (n: number) => n.toFixed(1).replace(/\.0$/, '')
  if (tokens < 1000) return tokens === 1 ? '1 token' : `${tokens} tokens`
  if (tokens < 1_000_000) return `${short(tokens / 1000)}k tokens`
  return `${short(tokens / 1_000_000)}M tokens`
}
