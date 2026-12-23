/**
 * Recolors a light, drawn interface for the dark Projects page, in the page's own plum ink rather than each
 * drawing's own hues:
 * - surfaces (background, cards, rows, fields, rules) become steps of the panel ink, cards a little lighter than
 *   the background behind them, as dark interfaces do;
 * - text becomes a warm near-white, dimmer for secondary text. Green and warm text keeps its hue, since in these
 *   drawings it marks a selected state, and white text on a colored bar stays white;
 * - chart series and accents keep their colors, which already read on dark.
 * Only fill, stroke and stop-color change, so drop shadows stay as drawn.
 */
const INK_HUE = 262;

export function darkenSvg(svg: string) {
  return svg.replace(/<([a-zA-Z]+)\b([^>]*)>/g, (tag: string, name: string, attributes: string) => {
    if (!/\b(fill|stroke|stop-color)="#/.test(attributes)) return tag;
    const text = name === 'text' || name === 'tspan' || (name === 'g' && /\bfont-size=/.test(attributes));
    return tag.replace(/\b(fill|stroke|stop-color)="(#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6})"/g, (_, attribute: string, hex: string) =>
      `${attribute}="${recolor(hex, attribute, name, text)}"`);
  });
}

function recolor(hex: string, attribute: string, element: string, text: boolean) {
  const [h, s, l] = toHsl(hex);

  if (text && attribute === 'fill') {
    if (l > 0.8) return '#ffffff';
    if (s > 0.3 && ((h >= 120 && h <= 185) || h <= 60 || h >= 330)) return toHex(h, Math.min(s, 0.5), 0.74);
    return toHex(INK_HUE, 0.14, clamp(1.02 - l * 0.5, 0.7, 0.93));
  }

  // The page behind the drawing, and the pale decorative blobs on it.
  if (attribute === 'stop-color') return toHex(INK_HUE, 0.16, 0.11);
  if (element === 'circle' && l > 0.8) return toHex(INK_HUE, 0.16, 0.13);

  if (l > 0.8) {
    // A pale tint that carries meaning (a selected chip, a matched row) keeps a dark trace of its hue.
    if (s > 0.35 && !(h > 190 && h < 235)) return toHex(h, 0.3, 0.2);
    // Cards, rows, fields and rules, lighter the further they were from white.
    return toHex(INK_HUE, 0.14, attribute === 'stroke' ? 0.32 : 0.17 + (1 - l) * 0.8);
  }

  // Gray rules and outlines.
  if (s < 0.3 && attribute === 'stroke') return toHex(INK_HUE, 0.1, clamp(1 - l, 0.34, 0.5));
  if (s < 0.22) return toHex(INK_HUE, 0.12, clamp(1 - l * 0.8, 0.3, 0.8));

  // Chart series and accents.
  return hex;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function toHsl(hex: string): [number, number, number] {
  const full = hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function toHex(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const value = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255).toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}
