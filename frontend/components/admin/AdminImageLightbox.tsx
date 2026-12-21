"use client";

import { useEffect } from "react";
import { X, ZoomIn } from "lucide-react";
import { PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";

export interface LightboxImageInfo {
  src: string;
  title?: string;
  variantLabel?: string;
  quantity?: number;
  sku?: string;
}

export function AdminImageLightbox({
  image,
  onClose,
}: {
  image: LightboxImageInfo | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!image) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Product image preview"
    >
      <div
        className="relative w-full max-w-xl rounded-3xl bg-card border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-border bg-muted/40">
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-foreground truncate flex items-center gap-1.5">
              <ZoomIn className="h-4 w-4 text-primary shrink-0" />
              <span>{image.title || "Ordered Product Preview"}</span>
            </p>
            {(image.variantLabel || image.sku || image.quantity) && (
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {[
                  image.variantLabel,
                  image.quantity ? `Qty: ×${image.quantity}` : null,
                  image.sku ? `SKU: ${image.sku}` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-muted hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shrink-0 cursor-pointer"
            aria-label="Close preview"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 bg-muted/20 flex items-center justify-center">
          <img
            src={image.src || PLACEHOLDER_PRODUCT_SVG}
            alt={image.title || "Product preview"}
            className="max-h-[70vh] w-auto max-w-full rounded-2xl object-contain border border-border bg-white shadow-sm"
            onError={(e) => {
              const target = e.currentTarget as HTMLImageElement;
              target.onerror = null;
              target.src = PLACEHOLDER_PRODUCT_SVG;
            }}
          />
        </div>
      </div>
    </div>
  );
}
