import ts from 'typescript'

/**
 * Person-visible text hard-coded in UI-facing TypeScript (a UI `.ts` file, see
 * translated-scope.ts `uiTsFiles`, or a Svelte `<script>` block): a string literal
 * with a letter assigned to an object property whose name is one people read
 * (`{ label: 'Overview' }`, `{ title: open ? 'Hide' : 'Show' }`). Structural only:
 * the TypeScript AST says where the literal sits; nothing judges its meaning.
 * Literals elsewhere (call arguments, comparisons, keys, other properties) are code.
 */
export const READ_PROPERTIES: ReadonlySet<string> = new Set([
  'label',
  'title',
  'placeholder',
  'blurb',
  'heading',
  'hint',
  'subtitle',
  'emptyText',
  'tooltip',
  'cta',
  'description',
])

const LETTER = /\p{L}/u

export type HardcodedScriptText = {
  kind: 'property'
  attribute: string
  text: string
  line: number
}

const squash = (text: string) => text.replace(/\s+/g, ' ').trim()

/** The literals an initializer renders as-is (same branch rule as the Svelte check). */
function literals(e: ts.Expression, out: ts.Node[]): void {
  if (
    ts.isStringLiteral(e) ||
    ts.isNoSubstitutionTemplateLiteral(e) ||
    ts.isTemplateExpression(e)
  ) {
    out.push(e)
    if (ts.isTemplateExpression(e))
      for (const span of e.templateSpans) literals(span.expression, out)
  } else if (ts.isConditionalExpression(e)) {
    literals(e.whenTrue, out)
    literals(e.whenFalse, out)
  } else if (ts.isBinaryExpression(e)) {
    const op = e.operatorToken.kind
    if (
      op === ts.SyntaxKind.BarBarToken ||
      op === ts.SyntaxKind.QuestionQuestionToken ||
      op === ts.SyntaxKind.AmpersandAmpersandToken
    ) {
      literals(e.left, out)
      literals(e.right, out)
    }
  } else if (
    ts.isParenthesizedExpression(e) ||
    ts.isAsExpression(e) ||
    ts.isSatisfiesExpression(e)
  ) {
    literals(e.expression, out)
  }
}

function literalText(node: ts.Node): string {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return squash(node.text)
  if (ts.isTemplateExpression(node)) {
    return squash([node.head.text, ...node.templateSpans.map((s) => s.literal.text)].join('…'))
  }
  return ''
}

function propertyName(name: ts.PropertyName): string | undefined {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name)) return name.text
  return undefined
}

/**
 * @param allow exact trimmed strings that stay as written (brand names, symbols).
 */
export function findHardcodedScriptText(
  source: string,
  allow: ReadonlySet<string> = new Set(),
  fileName = 'script.ts',
): HardcodedScriptText[] {
  const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
  const found: HardcodedScriptText[] = []
  const walk = (node: ts.Node) => {
    if (ts.isPropertyAssignment(node)) {
      const name = propertyName(node.name)
      if (name && READ_PROPERTIES.has(name)) {
        const hits: ts.Node[] = []
        literals(node.initializer, hits)
        for (const hit of hits) {
          const text = literalText(hit)
          if (!LETTER.test(text) || allow.has(text)) continue
          const line = file.getLineAndCharacterOfPosition(hit.getStart(file)).line + 1
          found.push({ kind: 'property', attribute: name, text, line })
        }
      }
    }
    ts.forEachChild(node, walk)
  }
  walk(file)
  return found
}
