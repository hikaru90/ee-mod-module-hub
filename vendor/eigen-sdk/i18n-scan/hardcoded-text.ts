import { parse } from 'svelte/compiler'
import { findHardcodedScriptText } from './hardcoded-ts-text.ts'

/**
 * Finds person-visible text written straight into a Svelte file instead of going
 * through Paraglide (`m.key()`). Structural only: the Svelte AST says where text
 * sits; nothing here judges what the text means. A hit is any string with a
 * letter (\p{L}) in one of these positions:
 *
 * - `text`: a template text node outside `{…}`;
 * - `attribute`: a read attribute (aria-label, placeholder, title, alt) on any
 *   element or component, written literally (`title="Close"`) or as a rendered
 *   literal (`title={open ? 'Hide' : 'Show'}`);
 * - `prop`: a read prop (label, description, heading, …) on a component, same forms;
 * - `expression`: a rendered literal in a template `{…}` tag: a string or template
 *   literal, or such a literal in a branch of `a ? b : c` / `a || b` / `a ?? b` /
 *   `a && b` or inside a template literal's `${…}`. Literals passed to calls, used
 *   as object keys, compared, or put on other attributes (class, href) are code;
 * - `property`: in the `<script>` blocks, a literal assigned to a read object
 *   property (see hardcoded-ts-text.ts).
 *
 * Never scanned: `<style>`, `<script>`, and the code elements `<code>`, `<pre>`,
 * `<kbd>`, `<samp>` (samples and keys read the same in every language), `{@html}`
 * (markup), directives (`style:`, `class:`, `bind:`, …) and other attributes.
 */
export type HardcodedText = {
  kind: 'text' | 'attribute' | 'prop' | 'expression' | 'property'
  /** The attribute, prop or object-property name for kinds 'attribute', 'prop', 'property'. */
  attribute?: string
  text: string
  line: number
}

/** Attributes people read, on elements and components alike. */
export const READ_ATTRIBUTES: ReadonlySet<string> = new Set([
  'aria-label',
  'placeholder',
  'title',
  'alt',
])

/** Component props that carry text people read. */
export const READ_PROPS: ReadonlySet<string> = new Set([
  'label',
  'title',
  'description',
  'placeholder',
  'text',
  'heading',
  'message',
  'hint',
  'subtitle',
  'caption',
  'tooltip',
  'emptyText',
  'empty',
  'confirmLabel',
  'cancelLabel',
  'submitLabel',
  'aria-label',
])

const CODE_ELEMENTS = new Set(['code', 'pre', 'kbd', 'samp'])
/** The kit's keyboard key renders a <kbd>: its keys read the same in every language too. */
const CODE_COMPONENTS = new Set(['Kbd', 'Kbd.Root'])

const COMPONENT_TYPES = new Set(['Component', 'SvelteComponent', 'SvelteSelf'])

const LETTER = /\p{L}/u

type Node = {
  type: string
  start: number
  data?: string
  name?: string
  value?: unknown
  [key: string]: unknown
}

export function lineAt(source: string, offset: number): number {
  let line = 1
  for (let i = 0; i < offset && i < source.length; i++) if (source[i] === '\n') line++
  return line
}

function visit(node: unknown, onNode: (n: Node) => boolean): void {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) {
    for (const child of node) visit(child, onNode)
    return
  }
  const n = node as Node
  if (typeof n.type === 'string' && !onNode(n)) return
  for (const [key, value] of Object.entries(n)) {
    if (key === 'parent' || key === 'metadata') continue
    if (value && typeof value === 'object') visit(value, onNode)
  }
}

const squash = (text: string) => text.replace(/\s+/g, ' ').trim()

/**
 * The string literals an expression renders as-is: the expression itself when it
 * is a string or template literal, else the branches of a conditional or logical
 * expression and a template literal's `${…}` parts, recursively. Nothing else
 * (calls, members, comparisons) is followed.
 */
export function renderedLiterals(expression: unknown): { text: string; start: number }[] {
  const out: { text: string; start: number }[] = []
  const walk = (e: unknown) => {
    if (!e || typeof e !== 'object') return
    const n = e as Node
    switch (n.type) {
      case 'Literal':
        if (typeof n.value === 'string') out.push({ text: squash(n.value), start: n.start })
        return
      case 'TemplateLiteral': {
        const quasis = (n.quasis as { value: { cooked?: string; raw: string } }[]) ?? []
        const text = squash(quasis.map((q) => q.value.cooked ?? q.value.raw).join('…'))
        out.push({ text, start: n.start })
        for (const part of (n.expressions as unknown[]) ?? []) walk(part)
        return
      }
      case 'ConditionalExpression':
        walk(n.consequent)
        walk(n.alternate)
        return
      case 'LogicalExpression':
        walk(n.left)
        walk(n.right)
        return
      default:
        return
    }
  }
  walk(expression)
  return out
}

/**
 * @param allow exact trimmed strings that stay as written (brand names, symbols).
 */
export function findHardcodedText(
  source: string,
  allow: ReadonlySet<string> = new Set(),
): HardcodedText[] {
  const ast = parse(source, { modern: true })
  const found: HardcodedText[] = []
  const keep = (text: string) => LETTER.test(text) && !allow.has(text)

  const attributeValue = (kind: 'attribute' | 'prop', name: string, value: unknown) => {
    const parts: Node[] = Array.isArray(value)
      ? (value as Node[])
      : value && typeof value === 'object'
        ? [value as Node]
        : []
    for (const part of parts) {
      if (part.type === 'Text' && typeof part.data === 'string') {
        const text = squash(part.data)
        if (keep(text))
          found.push({ kind, attribute: name, text, line: lineAt(source, part.start) })
      } else if (part.type === 'ExpressionTag') {
        for (const lit of renderedLiterals(part.expression)) {
          if (keep(lit.text))
            found.push({ kind, attribute: name, text: lit.text, line: lineAt(source, lit.start) })
        }
      }
    }
  }

  const handle = (node: Node): boolean => {
    // Code inside <style> or <script> elements in markup is not template text.
    if (node.type === 'RegularElement' && (node.name === 'style' || node.name === 'script'))
      return false
    // <code>, <pre>, <kbd>, <samp> hold code samples and keys, the same in every language.
    if (
      node.type === 'RegularElement' &&
      typeof node.name === 'string' &&
      CODE_ELEMENTS.has(node.name)
    )
      return false
    if (node.type === 'Component' && typeof node.name === 'string' && CODE_COMPONENTS.has(node.name)) return false
    // Directives (style:, class:, bind:, on:, use:, transition:) carry code.
    if (node.type.endsWith('Directive')) return false
    if (node.type === 'Text' && typeof node.data === 'string') {
      const text = squash(node.data)
      if (keep(text)) found.push({ kind: 'text', text, line: lineAt(source, node.start) })
      return true
    }
    if (node.type === 'ExpressionTag') {
      for (const lit of renderedLiterals(node.expression)) {
        if (keep(lit.text))
          found.push({ kind: 'expression', text: lit.text, line: lineAt(source, lit.start) })
      }
      return false
    }
    if (COMPONENT_TYPES.has(node.type) && Array.isArray(node.attributes)) {
      for (const attr of node.attributes as Node[]) {
        if (attr.type !== 'Attribute' || typeof attr.name !== 'string') continue
        if (READ_ATTRIBUTES.has(attr.name)) attributeValue('attribute', attr.name, attr.value)
        else if (READ_PROPS.has(attr.name)) attributeValue('prop', attr.name, attr.value)
      }
      // The component's children (fragment) are template too.
      visit(node.fragment, handle)
      return false
    }
    if (
      node.type === 'Attribute' &&
      typeof node.name === 'string' &&
      READ_ATTRIBUTES.has(node.name)
    ) {
      attributeValue('attribute', node.name, node.value)
      return false
    }
    // Other attributes (class, href, data-*) carry code, not read text.
    if (node.type === 'Attribute') return false
    return true
  }
  visit(ast.fragment, handle)

  for (const script of [ast.module, ast.instance]) {
    if (!script) continue
    const content = script.content as unknown as { start: number; end: number }
    const offsetLine = lineAt(source, content.start) - 1
    for (const hit of findHardcodedScriptText(source.slice(content.start, content.end), allow)) {
      found.push({ ...hit, line: hit.line + offsetLine })
    }
  }
  return found.sort((a, b) => a.line - b.line)
}
