/**
 * The i18n guard's only exceptions (npm run lint:i18n, hardcoded-text.spec.ts).
 * Each entry says why it stays as written. This is NOT a baseline of open work:
 * person-visible words and sentences belong in messages/{en,de}.json; an entry
 * here is text that reads the same in every language (brand and product names,
 * format samples, symbols).
 */
export const UNTRANSLATABLE: readonly { text: string; reason: string }[] = [
  { text: 'eigenEnterprise', reason: 'product name' },
  { text: 'GitHub Copilot', reason: 'third-party product name' },
  { text: 'eigenEnterprise Mail', reason: 'product name' },
  { text: 'English', reason: 'language picker: each language is named in itself (endonym)' },
  { text: 'Deutsch', reason: 'language picker: each language is named in itself (endonym)' },
  // Technical names and units, the same in every language.
  { text: 'HTML', reason: 'format name' },
  { text: 'MJML', reason: 'format name' },
  { text: 'MCP', reason: 'protocol name (Model Context Protocol)' },
  { text: 'API', reason: 'technical term, same in German' },
  { text: 'SHA-256', reason: 'hash algorithm name before a document fingerprint' },
  { text: '· HTTP …', reason: 'protocol name with a status code' },
  { text: '· … ms', reason: 'SI unit abbreviation' },
  { text: 'ms', reason: 'SI unit abbreviation' },
  { text: 'p50', reason: 'percentile notation' },
  { text: 'p95', reason: 'percentile notation' },
  { text: ':xx UTC', reason: 'time-format sample with the UTC time zone' },
  { text: 'v', reason: 'version prefix before a version number' },
  { text: 'Aa', reason: 'typeface sample glyphs' },
  { text: 'AmazonSESFullAccess', reason: 'AWS managed-policy name the person types into AWS' },
  { text: 'AmazonSNSFullAccess', reason: 'AWS managed-policy name the person types into AWS' },
  { text: 'console.cloud.google.com', reason: 'host name to visit' },
  { text: 'entra.microsoft.com', reason: 'host name to visit' },
  // Format samples in placeholders: what to type, not words.
  { text: 'github_pat_…', reason: 'token-format sample' },
  { text: 'sk-…', reason: 'API-key format sample' },
  { text: 'sk-...', reason: 'API-key format sample' },
  { text: 'EE1-…', reason: 'recovery-key format sample' },
  { text: 'eec1.…', reason: 'encryption-key format sample' },
  { text: 'hello@…', reason: 'address format sample' },
  { text: 'https://', reason: 'URL format sample' },
  { text: 'https://…', reason: 'URL format sample' },
  { text: 'https://example.com', reason: 'URL format sample' },
  { text: 'https://example.com/webhooks/mail', reason: 'URL format sample' },
  { text: 'https://fsn1.your-objectstorage.com', reason: 'S3 endpoint format sample' },
  { text: 'https://openrouter.ai/api/v1', reason: 'base-URL format sample' },
  { text: 'eu-central-1', reason: 'S3 region id sample' },
  { text: 'Agent', reason: 'same word in German (AI activity: the call ran through an agent)' },
  { text: 'Gateway', reason: 'technical term, same in German (AI activity: the model gateway)' },
  { text: 'common', reason: 'Microsoft Entra tenant id sample (a literal value)' },
]

export const UNTRANSLATABLE_TEXT: ReadonlySet<string> = new Set(UNTRANSLATABLE.map((e) => e.text))
