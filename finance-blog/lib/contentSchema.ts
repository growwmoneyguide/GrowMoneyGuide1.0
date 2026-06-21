/**
 * Content schema enforcement for blog posts.
 *
 * Blog content is rendered with dangerouslySetInnerHTML inside .prose-finance
 * (see app/globals.css). That stylesheet only has rules for a fixed set of tags.
 * Anything outside this allowlist either renders unstyled (breaking the design)
 * or is a potential XSS vector if it ever came from an untrusted source.
 *
 * This module is the single chokepoint all imported content (DOCX/PDF/TXT/pasted
 * HTML) passes through before being saved, so the schema is enforced in exactly
 * one place.
 */

// Tags the .prose-finance stylesheet actually has rules for.
// Keep this in sync with app/globals.css — anything not listed here gets stripped.
const ALLOWED_TAGS = new Set([
  'h1', 'h2', 'h3', 'h4',
  'p', 'br', 'hr',
  'strong', 'b', 'em', 'i', 'u', 'code', 'pre',
  'a',
  'ul', 'ol', 'li',
  'blockquote',
  'img',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
])

// Per-tag attribute allowlist. Everything else (style=, onclick=, class=, etc.)
// is stripped — this is what stops a pasted Word doc's inline styles or a
// malicious script attribute from ever reaching the page.
const ALLOWED_ATTRS: Record<string, string[]> = {
  a: ['href', 'title'],
  img: ['src', 'alt'],
}

const SELF_CLOSING = new Set(['br', 'hr', 'img'])

// Heading levels above h4 don't exist in the design system — collapse them down
// rather than letting an unstyled h5/h6 slip through.
const HEADING_DOWNGRADE: Record<string, string> = {
  h5: 'h4',
  h6: 'h4',
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Lighter-touch sanitizer used on every manual save (the editor's textarea
 * teaches admins to write raw HTML directly, so we don't want to force every
 * hand-written post through the strict tag allowlist above and risk reformatting
 * something intentional). This only strips genuinely dangerous content:
 * <script>/<style> blocks, on*= event handler attributes, and javascript: URIs.
 * Anything else the admin typed is left exactly as written.
 */
export function stripDangerousHtml(html: string): string {
  if (!html) return ''
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son\w+\s*=\s*'[^']*'/gi, '')
    .replace(/(href|src)\s*=\s*"\s*javascript:[^"]*"/gi, '$1="#"')
    .replace(/(href|src)\s*=\s*'\s*javascript:[^']*'/gi, "$1='#'")
}

/**
 * Sanitizes arbitrary HTML (from mammoth's DOCX conversion, pasted content,
 * or anywhere else) down to only the tags/attributes the blog's stylesheet
 * and renderer support. Disallowed tags are unwrapped (their text content is
 * kept) rather than deleted outright, so no content is silently lost.
 */
export function sanitizeToSchema(html: string): string {
  if (!html) return ''

  // Strip script/style blocks and their contents entirely — never unwrap these,
  // since unwrapping would leak raw JS/CSS as visible text.
  let cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    // Strip on* event handler attributes wherever they appear, belt-and-suspenders
    // ahead of the tag-by-tag pass below.
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son\w+\s*=\s*'[^']*'/gi, '')

  // Walk every tag and rebuild it using only allowed tags/attrs.
  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (full, rawTag: string, rawAttrs: string) => {
    const isClosing = full.startsWith('</')
    let tag = rawTag.toLowerCase()
    tag = HEADING_DOWNGRADE[tag] || tag

    if (!ALLOWED_TAGS.has(tag)) {
      // Unwrap: drop the tag but keep whatever text/children sit between it,
      // since the regex pass only sees the tag itself, returning '' here
      // naturally has that effect over the whole pass.
      return ''
    }

    if (isClosing) {
      return SELF_CLOSING.has(tag) ? '' : `</${tag}>`
    }

    const allowedForTag = ALLOWED_ATTRS[tag] || []
    let attrs = ''
    if (allowedForTag.length > 0) {
      for (const attrName of allowedForTag) {
        const re = new RegExp(`${attrName}\\s*=\\s*"([^"]*)"|${attrName}\\s*=\\s*'([^']*)'`, 'i')
        const m = rawAttrs.match(re)
        if (m) {
          const value = m[1] ?? m[2] ?? ''
          // Block javascript: URIs on href/src — the one place a stripped-attribute
          // approach could still be abused if a value sneaks through.
          if ((attrName === 'href' || attrName === 'src') && /^\s*javascript:/i.test(value)) continue
          attrs += ` ${attrName}="${escapeAttr(value)}"`
        }
      }
    }

    return SELF_CLOSING.has(tag) ? `<${tag}${attrs} />` : `<${tag}${attrs}>`
  })

  // Collapse runs of blank paragraphs/whitespace left behind by stripped tags.
  cleaned = cleaned
    .replace(/(<p>\s*<\/p>\s*){2,}/g, '<p></p>')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  return cleaned
}

/** Converts plain text (.txt uploads) into paragraph-wrapped HTML. */
export function textToSchemaHtml(text: string): string {
  return text
    .split(/\r?\n\s*\r?\n/) // blank-line-separated paragraphs
    .map(block => block.trim())
    .filter(Boolean)
    .map(block => {
      // Preserve single line breaks within a paragraph as <br/>
      const withBreaks = block.split(/\r?\n/).map(line => escapeAttr(line)).join('<br />')
      return `<p>${withBreaks}</p>`
    })
    .join('\n')
}
