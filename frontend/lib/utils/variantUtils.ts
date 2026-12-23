import { getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";

export interface VariantLike {
  id?: number | string;
  sku?: string | null;
  size?: string | null;
  color?: string | null;
  attributes?: Record<string, string> | null;
  image_url?: string | null;
  is_active?: boolean;
  product?: {
    name?: string | null;
    images?: Array<{ url?: string; image_url?: string; is_primary?: boolean } | string> | null;
  } | null;
}

/**
 * Extract normalized [AttributeName, Value] pairs from a variant.
 * Supports dynamic custom attributes JSON (`{"Phone Model":"iPhone 16 Pro","Color":"Black","Shape":"V-Shape"}`)
 * and gracefully falls back to legacy `size` & `color` columns for older products.
 */
export function getVariantAttributes(variant?: VariantLike | null): Array<[string, string]> {
  if (!variant) return [];
  const rawAttrs = variant.attributes;
  if (rawAttrs && typeof rawAttrs === "object" && !Array.isArray(rawAttrs)) {
    const entries = Object.entries(rawAttrs)
      .map(([k, v]) => [String(k).trim(), String(v ?? "").trim()] as [string, string])
      .filter(([k, v]) => k.length > 0 && !k.startsWith("_") && v.length > 0);
    if (entries.length > 0) return entries;
  }

  const fallback: Array<[string, string]> = [];
  if (variant.size && String(variant.size).trim()) {
    fallback.push(["Model", String(variant.size).trim()]);
  }
  if (variant.color && String(variant.color).trim()) {
    fallback.push(["Color", String(variant.color).trim()]);
  }
  return fallback;
}

/**
 * Format a clean human-readable label for a variant (e.g. "iPhone 16 Pro · Black · V-Shape").
 */
export function formatVariantLabel(variant?: VariantLike | null, fallback = "Standard"): string {
  const attrs = getVariantAttributes(variant);
  if (attrs.length > 0) {
    return attrs.map(([, val]) => val).join(" · ");
  }
  return variant?.sku || fallback;
}

/**
 * Extract unique ordered attribute groups across a product's variants for storefront pill rendering.
 * Example: [{ name: "Phone Model", values: ["iPhone 16 Pro", "S24 Ultra"] }, { name: "Color", values: ["Black", "Green"] }, { name: "Shape", values: ["V-Shape", "Round"] }]
 */
export function extractProductOptionGroups(
  variants?: VariantLike[] | null,
  legacyModelHeading = "Select Phone Model"
): Array<{ name: string; values: string[] }> {
  const activeVariants = (variants || []).filter((v) => v && v.is_active !== false);
  const list = activeVariants.length > 0 ? activeVariants : variants || [];
  if (list.length === 0) return [];

  // Check if any variant has visible dynamic custom `attributes` (ignoring internal `_` metadata keys like `_color_hex`)
  const hasCustomAttrs = list.some(
    (v) =>
      v.attributes &&
      typeof v.attributes === "object" &&
      Object.keys(v.attributes).some((k) => !String(k).trim().startsWith("_"))
  );

  if (hasCustomAttrs) {
    const map = new Map<string, Set<string>>();
    for (const v of list) {
      for (const [k, val] of getVariantAttributes(v)) {
        if (!map.has(k)) map.set(k, new Set());
        map.get(k)!.add(val);
      }
    }
    return Array.from(map.entries()).map(([name, set]) => ({
      name,
      values: Array.from(set),
    }));
  }

  // Legacy size + color fallback
  const groups: Array<{ name: string; values: string[] }> = [];
  const models = Array.from(new Set(list.map((v) => v.size).filter(Boolean) as string[]));
  const colors = Array.from(new Set(list.map((v) => v.color).filter(Boolean) as string[]));
  if (models.length > 0) groups.push({ name: legacyModelHeading, values: models });
  if (colors.length > 0) groups.push({ name: "Color Option", values: colors });
  return groups;
}

/**
 * Resolve the exact image for a variant, strictly prioritizing `variant.image_url`,
 * then a sibling variant of the exact same Color/Shape that has an `image_url`,
 * before falling back to the parent product's primary cover image.
 */
export function getVariantImage(
  variant?: VariantLike | null,
  product?: { images?: any[]; variants?: VariantLike[]; primary_image?: string | null; image_url?: string | null } | null
): string {
  if (variant?.image_url && String(variant.image_url).trim()) {
    return getImageUrl(variant.image_url);
  }
  const prod = product || (variant?.product as any);
  // Sibling variant color/attribute photo fallback so selecting e.g. iPhone 16 + Black still uses Black's photo
  if (variant && prod && Array.isArray(prod.variants) && prod.variants.length > 0) {
    const vColor =
      (variant.color && String(variant.color).trim().toLowerCase()) ||
      String(Object.entries(variant.attributes || {}).find(([k]) => /colou?r|কালার/i.test(k))?.[1] ?? "").trim().toLowerCase() ||
      "";
    if (vColor) {
      const sibling = prod.variants.find((sv: any) => {
        if (!sv?.image_url || !String(sv.image_url).trim()) return false;
        const sColor =
          (sv.color && String(sv.color).trim().toLowerCase()) ||
          String(Object.entries(sv.attributes || {}).find(([k]) => /colou?r|কালার/i.test(k))?.[1] ?? "").trim().toLowerCase() ||
          "";
        return sColor === vColor;
      });
      if (sibling?.image_url) return getImageUrl(sibling.image_url);
    }
  }
  if (prod) {
    const imgs = Array.isArray(prod.images) ? prod.images : [];
    const primary = imgs.find((im: any) => im && typeof im === "object" && im.is_primary) || imgs[0];
    const raw =
      (typeof primary === "string" ? primary : primary?.url || primary?.image_url) ||
      (prod as any).primary_image ||
      (prod as any).image_url ||
      null;
    if (raw) return getImageUrl(raw);
  }
  return PLACEHOLDER_PRODUCT_SVG;
}
