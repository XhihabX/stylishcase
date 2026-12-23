/**
 * Shared exact color swatch resolver for Storefront Product Cards & Admin Live Preview.
 * Resolves:
 *  1) Direct hex / rgb / hsl color codes
 *  2) Multi-word flagship & phone-case colors in strict priority order (e.g. "Rose Gold" before "Gold")
 *  3) Special finishes ("Clear / Transparent / Frosted", "Multicolor / Rainbow / Gradient")
 *  4) Bangla color names ("কালো", "সাদা", "লাল", "নীল", "সবুজ", "হলুদ", "গোলাপি", etc.)
 *  5) Single-word English colors & native browser CSS.supports('color', ...) validation
 */

export interface ColorSwatchStyle {
  background: string;
  isLight?: boolean;
}

const ORDERED_COLOR_RULES: Array<[RegExp, string, boolean?]> = [
  // Special finishes
  [/multicolor|multi[\s-]?color|rainbow|gradient|aurora|holographic|iridescent/i, "conic-gradient(from 0deg, #EF4444, #F59E0B, #10B981, #3B82F6, #8B5CF6, #EC4899, #EF4444)", false],
  [/clear\s*black|transparent\s*black|smok[ey]?\s*black|translucent\s*black/i, "linear-gradient(135deg, #27272A 0%, #52525B 55%, #18181B 100%)", false],
  [/clear|transparent|crystal|translucent|frosted|frost|স্বচ্ছ/i, "linear-gradient(135deg, #FFFFFF 0%, #E2E8F0 50%, #F8FAFC 100%)", true],

  // Multi-word compound & flagship phone colors (MUST come before single words like "gold", "blue", "green", "black")
  [/rose\s*gold|rosegold/i, "#E0A39A", false],
  [/desert\s*titanium/i, "#C6A989", false],
  [/natural\s*titanium/i, "#B8B4AC", true],
  [/white\s*titanium/i, "#F2F1ED", true],
  [/black\s*titanium/i, "#242528", false],
  [/blue\s*titanium/i, "#495464", false],
  [/sierra\s*blue/i, "#9BB5CE", true],
  [/pacific\s*blue/i, "#2E4756", false],
  [/sky\s*blue|ice\s*blue|baby\s*blue|light\s*blue|powder\s*blue/i, "#87CEEB", true],
  [/navy\s*blue|navy|deep\s*blue|dark\s*blue|midnight\s*blue|cobalt/i, "#1B365D", false],
  [/royal\s*blue|ultramarine/i, "#2B59C3", false],
  [/alpine\s*green|forest\s*green|forest\s*pine|pine\s*green|pine|dark\s*green|deep\s*green|emerald/i, "#0E3A2F", false],
  [/midnight\s*green/i, "#4E5851", false],
  [/mint\s*green|mint|sage\s*green|sage|pistachio|light\s*green|pastel\s*green/i, "#8FD3B6", true],
  [/olive\s*green|olive|army\s*green|army|moss|khaki/i, "#556B2F", false],
  [/deep\s*purple|dark\s*purple|plum|eggplant/i, "#4E3A5E", false],
  [/light\s*purple|lavender|lilac/i, "#B8A4D9", true],
  [/hot\s*pink|magenta|fuchsia/i, "#D63384", false],
  [/baby\s*pink|light\s*pink|pastel\s*pink|blush|sakura/i, "#F4B8C4", true],
  [/wine\s*red|wine|burgundy|maroon|dark\s*red|oxblood/i, "#6E1F2E", false],
  [/space\s*black|matte\s*black|jet\s*black|obsidian|onyx|carbon\s*fiber|carbon/i, "#17191C", false],
  [/space\s*gr[ae]y|graphite|gunmetal|charcoal|dark\s*gr[ae]y|anthracite/i, "#464B52", false],
  [/light\s*gr[ae]y|silver|ash\s*gr[ae]y|platinum/i, "#C6CBD0", true],
  [/off\s*white|starlight|ivory|pearl|cream|milk\s*white|alabaster/i, "#F5F2EB", true],
  [/dark\s*brown|coffee|chocolate|espresso|mocha|walnut/i, "#4E3222", false],
  [/light\s*brown|camel|tan|caramel|cognac|chestnut|saddle\s*brown|leather/i, "#A86E3E", false],
  [/champagne\s*gold|champagne|sand\s*gold|warm\s*sand|sand|beige/i, "#D4BE98", true],

  // Bangla color names
  [/কালো/i, "#17191C", false],
  [/সাদা/i, "#F5F4F0", true],
  [/লাল/i, "#C83232", false],
  [/নীল/i, "#1E4E9C", false],
  [/সবুজ/i, "#1E6B45", false],
  [/হলুদ/i, "#E8BE38", true],
  [/গোলাপি|গোলাপী/i, "#E68AA1", false],
  [/বেগুনি|বেগুনী/i, "#6E4C9A", false],
  [/বাদামী|বাদামি|খয়েরি|খয়েরী/i, "#6B4423", false],
  [/সোনালী|সোনালি/i, "#D4AF37", false],
  [/রূপালী|রুপালি/i, "#C6CBD0", true],
  [/কমলা/i, "#E06D22", false],
  [/ধূসর/i, "#7E858C", false],

  // Single-word English colors
  [/black|midnight/i, "#17191C", false],
  [/white|snow/i, "#F5F4F0", true],
  [/red|crimson|scarlet|cherry|ruby/i, "#C83232", false],
  [/coral|salmon|peach/i, "#E57A6B", false],
  [/pink|rose/i, "#E295A5", false],
  [/orange|tangerine|terracotta|apricot|rust/i, "#DF6B27", false],
  [/yellow|lemon|mustard|amber|sunflower/i, "#E8BE38", true],
  [/gold|golden|brass/i, "#D4AF37", false],
  [/bronze|copper/i, "#A66A3E", false],
  [/brown|wood|cocoa/i, "#6B4423", false],
  [/green|lime|jade/i, "#2D7A4F", false],
  [/teal|cyan|turquoise|aqua/i, "#1B8A85", false],
  [/blue|azure|denim/i, "#2563EB", false],
  [/purple|violet|indigo/i, "#6B4C9A", false],
  [/titanium|gr[ae]y|smoke|slate|ash/i, "#7E858C", false],
];

function isLightHex(hex: string): boolean {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.slice(0, 6);
  if (!/^[0-9a-f]{6}$/i.test(full)) return false;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.78;
}

export function isValidHexColor(val?: string | null): boolean {
  if (!val) return false;
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(val.trim());
}

/**
 * Extract admin-picked custom hex color stored in `variant.attributes._color_hex`.
 */
export function getVariantColorHex(v: any): string | null {
  if (!v) return null;
  const raw =
    v?.attributes?._color_hex ??
    v?.color_hex ??
    null;
  if (typeof raw === "string" && isValidHexColor(raw)) {
    return raw.trim();
  }
  return null;
}

/**
 * Resolve a guaranteed 6-digit `#RRGGBB` hex string for `<input type="color" />`.
 */
export function resolveColorHex(colorName: string, customHex?: string | null): string {
  if (customHex && isValidHexColor(customHex)) {
    const clean = customHex.trim();
    if (clean.length === 4) {
      return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
    }
    return clean;
  }
  const raw = (colorName || "").trim();
  if (isValidHexColor(raw)) {
    return raw.length === 4
      ? `#${raw[1]}${raw[1]}${raw[2]}${raw[2]}${raw[3]}${raw[3]}`
      : raw;
  }
  for (const [pattern, bg] of ORDERED_COLOR_RULES) {
    if (pattern.test(raw)) {
      if (isValidHexColor(bg)) return bg;
      if (/clear|transparent|frost/i.test(raw)) return "#E2E8F0";
      if (/multicolor|rainbow|gradient/i.test(raw)) return "#8B5CF6";
    }
  }
  return "#9CA3AF";
}

export function resolveColorSwatch(colorName: string, customHex?: string | null): ColorSwatchStyle {
  // 0. Explicit admin-picked custom hex takes highest priority
  if (customHex && isValidHexColor(customHex)) {
    const hex = customHex.trim();
    return { background: hex, isLight: isLightHex(hex) };
  }

  const raw = (colorName || "").trim();
  if (!raw) return { background: "#9CA3AF", isLight: false };

  // 1. Direct CSS hex / rgb / hsl code
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(raw)) {
    return { background: raw, isLight: isLightHex(raw) };
  }
  if (/^(rgb|hsl)a?\(/i.test(raw)) {
    return { background: raw, isLight: false };
  }

  // 2. Priority-ordered curated & Bangla color rules
  for (const [pattern, bg, isLight] of ORDERED_COLOR_RULES) {
    if (pattern.test(raw)) {
      return { background: bg, isLight: Boolean(isLight) };
    }
  }

  // 3. Native browser CSS named color validation (e.g. "crimson", "orchid", "wheat", "sienna")
  if (typeof window !== "undefined" && typeof CSS !== "undefined" && typeof CSS.supports === "function") {
    const singleToken = raw.replace(/\s+/g, "");
    if (CSS.supports("color", singleToken)) {
      return { background: singleToken, isLight: false };
    }
  }

  // 4. Clean neutral fallback (never misleading green)
  return { background: "#9CA3AF", isLight: false };
}

export function getVariantColorName(v: any): string | null {
  if (!v) return null;
  if (v.color && String(v.color).trim()) return String(v.color).trim();
  if (v.attributes && typeof v.attributes === "object" && !Array.isArray(v.attributes)) {
    for (const [k, val] of Object.entries(v.attributes)) {
      if (/colou?r|কালার/i.test(String(k)) && String(val ?? "").trim()) {
        return String(val).trim();
      }
    }
  }
  return null;
}
