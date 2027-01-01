import React from "react";

const RTL_SCRIPT_RE =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

const BIDI_TOKEN_RE =
  /(?:Hall\s*\(\d{4}\)|Mifflin-St\s+Jeor(?:\s*\(\d{4}\))?|Katch-McArdle(?:\s*\(FFM\))?|Harris-Benedict|Cunningham|[+−±]?(?:\d[\d,.–\-]*\s*)?(?:kcal|ml|L|kg|lb|g|mg)\s*\/\s*(?:يوم|دن|رطل)|(?:[A-Za-z][A-Za-z0-9]*|[+−±<>≤≥]?[$€£¥₩₹₺₽₦]?\d[\d,.–\-/]*%?×?\+?)(?:(?:[\s.+\-–\u2212*/×÷^=:%&|/·]+[A-Za-z0-9%°+−±<>≤≥]+)+|(?:\/\s*(?:kg|hr|h|d)))?|\.ics)/g;

export function hasRtlCharacters(text: string): boolean {
  return RTL_SCRIPT_RE.test(text);
}

/**
 * Wraps Latin acronyms, model names, slash-separated macro/unit labels,
 * numbers, and percentages inside Arabic/Urdu strings with <bdi dir="ltr">
 * so BiDi reordering never scrambles mixed-script phrases.
 * Pure no-op for LTR strings.
 */
export function renderRtlBidi(
  text: string,
  forceWhenRtl?: boolean
): React.ReactNode {
  if (!text) return text;
  if (!hasRtlCharacters(text) && !forceWhenRtl) {
    return text;
  }

  const re = new RegExp(BIDI_TOKEN_RE.source, "g");
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    nodes.push(
      <bdi key={`bdi-${idx++}`} dir="ltr">
        {token}
      </bdi>
    );
    lastIndex = match.index + token.length;
  }

  if (nodes.length === 0) {
    return text;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

/**
 * Plain-text BiDi isolation using Unicode LRI/PDI (U+2066 .. U+2069)
 * for contexts where DOM elements (<bdi>) are invalid or undesired
 * such as <option>, title, aria-label, or SVG <text>.
 */
export function isolateBidiPlainText(
  text: string,
  forceWhenRtl?: boolean
): string {
  if (!text) return text;
  if (!hasRtlCharacters(text) && !forceWhenRtl) {
    return text;
  }
  const re = new RegExp(BIDI_TOKEN_RE.source, "g");
  return text.replace(re, (token) => `\u2066${token}\u2069`);
}
