"use client";

import { useState } from "react";
import { Eye, Heart, ShoppingBag, Zap } from "lucide-react";
import { formatCurrency, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";

interface LiveProductCardPreviewProps {
  name: string;
  categoryName?: string;
  imageUrl?: string | null;
  secondaryImageUrl?: string | null;
  basePrice: number;
  discountPrice?: number | null;
  models?: string[];
  colors?: string[];
  colorImageUrls?: Record<string, string>;
}

function resolveColorDot(colorName: string): string {
  const c = (colorName || "").toLowerCase();
  if (c.includes("pine") || c.includes("forest") || c.includes("green") || c.includes("olive")) return "#0E3A2F";
  if (c.includes("black") || c.includes("obsidian") || c.includes("midnight") || c.includes("graphite")) return "#1A1E22";
  if (c.includes("navy") || c.includes("blue") || c.includes("cobalt")) return "#1E3A5F";
  if (c.includes("titanium") || c.includes("gray") || c.includes("grey") || c.includes("silver")) return "#8E949A";
  if (c.includes("sand") || c.includes("gold") || c.includes("beige") || c.includes("desert") || c.includes("champagne")) return "#CBB496";
  if (c.includes("rose") || c.includes("pink") || c.includes("blush")) return "#D49B9B";
  if (c.includes("red") || c.includes("burgundy") || c.includes("wine") || c.includes("coral")) return "#A63A3A";
  if (c.includes("purple") || c.includes("lavender") || c.includes("violet")) return "#7B6896";
  if (c.includes("clear") || c.includes("transparent") || c.includes("crystal")) return "#E8ECEF";
  if (c.includes("white") || c.includes("pearl") || c.includes("cream")) return "#F5F4F0";
  return "#5A6B65";
}

export default function LiveProductCardPreview({
  name,
  categoryName,
  imageUrl,
  secondaryImageUrl,
  basePrice,
  discountPrice,
  models = [],
  colors = [],
  colorImageUrls = {},
}: LiveProductCardPreviewProps) {
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const rawBase = Number(basePrice) || 0;
  const rawDiscount = Number(discountPrice) || 0;
  const hasDiscount = rawDiscount > 0 && rawDiscount < rawBase;
  const currentPrice = hasDiscount ? rawDiscount : rawBase;
  const savingsAmount = hasDiscount ? Math.max(0, Math.round(rawBase - currentPrice)) : 0;
  const discountPercentage =
    hasDiscount && rawBase > 0 ? Math.round((1 - currentPrice / rawBase) * 100) : 0;

  const activeColor = selectedColor && colors.includes(selectedColor) ? selectedColor : null;
  const activeColorImg = activeColor ? colorImageUrls[activeColor] : null;
  const displayPrimary = activeColorImg || imageUrl || PLACEHOLDER_PRODUCT_SVG;
  const displaySecondary = activeColorImg ? null : secondaryImageUrl || null;

  return (
    <div className="admin-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Eye className="h-3.5 w-3.5 text-cyan-400" /> Live Storefront Preview
        </h2>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
          Instant 1:1
        </span>
      </div>

      {/* Light Storefront Stage Background so Admin sees exact customer view */}
      <div className="rounded-2xl bg-[#F8F7F4] p-3.5 border border-border/60">
        <div className="max-w-[260px] mx-auto">
          <article className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-[#E8E5DD] shadow-[0_4px_16px_rgba(14,58,47,0.08)]">
            {/* 1:1 Square Studio Image Stage */}
            <div className="relative aspect-square w-full overflow-hidden bg-[#F7F6F2]">
              <img
                src={displayPrimary}
                alt={name || "Product Preview"}
                className={`object-contain w-full h-full p-2 transition-all duration-500 ease-out ${
                  displaySecondary
                    ? "group-hover:opacity-0 group-hover:scale-105"
                    : "group-hover:scale-[1.05]"
                }`}
                onError={(e) => {
                  const t = e.currentTarget as HTMLImageElement;
                  t.onerror = null;
                  t.src = PLACEHOLDER_PRODUCT_SVG;
                }}
              />
              {displaySecondary && (
                <img
                  src={displaySecondary}
                  alt="Alternate view"
                  className="absolute inset-0 object-contain w-full h-full p-2 opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500 ease-out"
                />
              )}

              {hasDiscount && discountPercentage > 0 && (
                <span className="absolute top-2.5 left-2.5 bg-[#0E3A2F] text-white text-[10px] font-extrabold tracking-wide px-2.5 py-0.5 rounded-full shadow-sm z-10">
                  -{discountPercentage}%
                </span>
              )}

              <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center bg-white/85 text-[#465952] shadow-sm z-10">
                <Heart className="w-3.5 h-3.5" />
              </span>

              {models.length > 0 && (
                <span className="absolute bottom-2 left-2 right-2 w-fit max-w-[calc(100%-1rem)] truncate px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-md border border-white/70 text-[10px] font-semibold text-[#12231E] shadow-sm z-10">
                  {models[0]}
                  {models.length > 1 ? ` +${models.length - 1}` : ""}
                </span>
              )}
            </div>

            {/* Product Details */}
            <div className="p-3 flex flex-col gap-2">
              <div className="space-y-1">
                {categoryName && (
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6B7C76] truncate">
                    {categoryName}
                  </span>
                )}
                <h3 className="text-[13px] font-semibold text-[#12231E] leading-[1.35] line-clamp-2 min-h-[2.7em]">
                  {name?.trim() || "Your Product Title Preview"}
                </h3>

                {colors.length > 0 && (
                  <div className="flex items-center gap-1.5 pt-0.5">
                    {colors.slice(0, 4).map((color) => {
                      const isSel = (activeColor || colors[0]) === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          title={`Preview ${color}`}
                          style={{ backgroundColor: resolveColorDot(color) }}
                          className={`w-3.5 h-3.5 rounded-full shrink-0 cursor-pointer transition-transform ${
                            isSel
                              ? "ring-2 ring-offset-1 ring-[#0E3A2F] scale-110"
                              : "ring-1 ring-black/15 hover:scale-110"
                          }`}
                        />
                      );
                    })}
                    {colors.length > 4 && (
                      <span className="text-[10px] font-medium text-[#6B7C76]">
                        +{colors.length - 4}
                      </span>
                    )}
                    <span className="text-[10px] text-[#7B8B85] truncate ml-0.5">
                      {activeColor || colors[0]}
                    </span>
                  </div>
                )}
              </div>

              {/* Price + Action Row */}
              <div className="space-y-2 pt-1.5 border-t border-[#F1EFE9]">
                <div className="flex items-baseline justify-between gap-1.5 flex-wrap">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[16px] font-extrabold text-[#12231E] tracking-tight">
                      {formatCurrency(currentPrice)}
                    </span>
                    {hasDiscount && (
                      <span className="text-[11px] text-[#9CA3AF] line-through">
                        {formatCurrency(rawBase)}
                      </span>
                    )}
                  </div>
                  {hasDiscount && savingsAmount > 0 && (
                    <span className="text-[10px] font-bold text-[#1D7A57] bg-[#E6F1ED] px-2 py-0.5 rounded-full">
                      Save {formatCurrency(savingsAmount)}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 pointer-events-none select-none opacity-95">
                  <div className="flex-1 h-8 px-3 rounded-full bg-[#0E3A2F] text-white text-[11px] font-bold flex items-center justify-center gap-1 shadow-sm">
                    <Zap className="w-3 h-3 fill-current" />
                    <span>Order Now</span>
                  </div>
                  <div className="h-8 w-8 rounded-full flex items-center justify-center bg-[#F8F7F4] border border-[#DCD8CE] text-[#0E3A2F]">
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>

      <p className="text-[11px] text-muted-foreground text-center">
        ওয়েবসাইটে কাস্টমাররা প্রোডাক্ট কার্ডটি ঠিক এভাবেই দেখবে।
      </p>
    </div>
  );
}
