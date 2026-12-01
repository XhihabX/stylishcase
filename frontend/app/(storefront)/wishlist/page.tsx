"use client";

import { useWishlist } from "@/lib/hooks/useStorefront";
import { useCustomerAuth } from "@/lib/hooks/useCustomerAuth";
import { ChevronLeft, Heart, Loader2, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/v1\/?$/, "");
const PLACEHOLDER = "https://images.unsplash.com/photo-1578932750294-f5075e85f44a?q=80&w=600&auto=format&fit=crop";

function resolveImage(img: any): string {
  if (!img) return PLACEHOLDER;
  const raw = typeof img === "string" ? img : img.url || img.path || img.src || "";
  if (!raw) return PLACEHOLDER;
  return raw.startsWith("http") ? raw : `${API_BASE}/storage/${raw.replace(/^\//, "")}`;
}

export default function WishlistPage() {
  const { user, isLoading: isAuthLoading } = useCustomerAuth();
  const router = useRouter();
  const { data: wishlist, isLoading: isWishlistLoading } = useWishlist();

  useEffect(() => {
    if (!isAuthLoading && !user) router.push("/login");
  }, [user, isAuthLoading, router]);

  if (isAuthLoading || !user || isWishlistLoading) {
    return (
      <div className="min-h-screen bg-[#F8F8F8] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#111111]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8F8] py-10 lg:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1400px] mx-auto">

        <Link href="/" className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase text-[#525252] hover:text-[#111111] transition-colors mb-8">
          <ChevronLeft className="h-3.5 w-3.5" /> Back to Shop
        </Link>

        {/* Header */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-[#E5E7EB]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[#111111] flex items-center justify-center">
              <Heart className="h-5 w-5 text-[#F3F4F6] fill-[#F3F4F6]" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#111111] uppercase tracking-tight font-serif-brand">Wishlist</h1>
              <p className="text-xs text-[#525252]">{wishlist?.length || 0} saved item{(wishlist?.length || 0) !== 1 ? "s" : ""}</p>
            </div>
          </div>
          {wishlist && wishlist.length > 0 && (
            <Link href="/products" className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-[#E5E7EB] bg-white text-xs font-bold text-[#111111] uppercase tracking-wider hover:border-[#111111] transition-colors">
              <ShoppingBag className="h-3.5 w-3.5" /> Browse More
            </Link>
          )}
        </div>

        {!wishlist || wishlist.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-3xl border border-[#E5E7EB]">
            <div className="h-24 w-24 rounded-3xl bg-[#F8F8F8] border-2 border-dashed border-[#E5E7EB] flex items-center justify-center mb-6">
              <Heart className="h-10 w-10 text-[#E5E7EB]" />
            </div>
            <p className="text-xl font-extrabold text-[#111111] uppercase tracking-tight mb-2">Your wishlist is empty</p>
            <p className="text-sm text-[#525252] mb-8 max-w-xs">Save items you love to easily find them later.</p>
            <Link href="/products" className="px-8 py-3.5 rounded-2xl bg-[#111111] text-[#F3F4F6] text-xs font-extrabold tracking-widest uppercase hover:bg-[#525252] transition-all">
              Start Exploring
            </Link>
          </div>
        ) : (
          /* Product grid — same card as homepage */
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
            {wishlist.map((product: any) => (
              <Link key={product.id} href={`/products/${product.slug}`} className="group flex flex-col bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 overflow-hidden border border-[#E5E7EB]/40">
                <div className="relative aspect-square w-full overflow-hidden bg-[#F8F8F8] shrink-0">
                  <img
                    src={resolveImage(product.images?.[0])}
                    alt={product.name}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    onError={e => { (e.currentTarget as HTMLImageElement).src = PLACEHOLDER; }}
                  />
                  <div className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm">
                    <Heart className="h-3.5 w-3.5 text-[#E66437] fill-[#E66437]" />
                  </div>
                </div>
                <div className="p-3 sm:p-4 flex flex-col flex-1">
                  <h3 className="text-xs sm:text-sm font-bold text-[#111111] truncate mb-1 group-hover:text-[#525252] transition-colors">{product.name}</h3>
                  <p className="text-sm font-extrabold text-[#111111] mb-3">{formatCurrency(product.base_price)}</p>
                  <span className="w-full py-2.5 mt-auto text-[10px] sm:text-xs font-extrabold tracking-wider uppercase rounded-xl text-center block bg-[#111111] text-[#F3F4F6] group-hover:bg-[#525252] transition-all">
                    View Item
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
