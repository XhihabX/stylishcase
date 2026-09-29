"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useStorefrontProducts, useStorefrontCategories } from "@/lib/hooks/useStorefront";
import { formatCurrency } from "@/lib/utils";
import { useState, useEffect, Suspense } from "react";
import { Search, Loader2, ChevronRight, SlidersHorizontal } from "lucide-react";
import ProductCard from "@/components/storefront/ProductCard";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/v1\/?$/, "");
const PLACEHOLDER_IMG = "https://images.unsplash.com/photo-1578932750294-f5075e85f44a?q=80&w=600&auto=format&fit=crop";

function resolveImage(img: any): string {
  if (!img) return PLACEHOLDER_IMG;
  if (typeof img === "string") {
    return img.startsWith("http") ? img : `${API_BASE}/storage/${img.replace(/^\//, "")}`;
  }
  const raw = img.resolved_url || img.url || img.path || img.src || "";
  if (!raw) return PLACEHOLDER_IMG;
  return raw.startsWith("http") ? raw : `${API_BASE}/storage/${raw.replace(/^\//, "")}`;
}

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category");

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [categoryName, setCategoryName] = useState<string>("All Collections");
  const [categoryDesc, setCategoryDesc] = useState<string>("Discover our complete range of premium fashion.");
  const [showSearch, setShowSearch] = useState(false);

  const { data: categories } = useStorefrontCategories();

  useEffect(() => {
    if (urlCategory) {
      if (urlCategory === "new-arrivals")  { setCategoryName("New Arrivals");      setCategoryDesc("The latest additions to our exclusive collections."); }
      else if (urlCategory === "casual-wear") { setCategoryName("Casual Wear");    setCategoryDesc("Everyday comfort without compromising on style."); }
      else if (urlCategory === "exclusive")   { setCategoryName("Exclusive Edition"); setCategoryDesc("Limited run pieces crafted for the most discerning gentlemen."); }
      else if (urlCategory === "best-sellers"){ setCategoryName("Best Sellers");   setCategoryDesc("Our most loved and highly requested designs."); }
      else {
        setCategoryName(urlCategory.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase()));
        setCategoryDesc("Explore this premium collection.");
      }
      if (categories?.length) {
        const norm = (s: string) => s.toLowerCase().replace(/[\s&]+/g, "-").replace(/-+/g, "-").replace(/s$/, "");
        const target = norm(urlCategory);

        for (const cat of categories) {
          const slug = cat.name.toLowerCase().replace(/[\s&]+/g, "-").replace(/-+/g, "-");
          if (slug === urlCategory || norm(slug) === target || slug.startsWith(target) || target.startsWith(norm(slug))) {
            setCategoryId(cat.id);
            setCategoryName(cat.name);
            setCategoryDesc((cat as any).description || "Explore this premium collection.");
            return;
          }
          if (cat.children) {
            for (const child of cat.children) {
              const childSlug = child.name.toLowerCase().replace(/[\s&]+/g, "-").replace(/-+/g, "-");
              if (childSlug === urlCategory || norm(childSlug) === target || childSlug.startsWith(target) || target.startsWith(norm(childSlug))) {
                setCategoryId(child.id);
                setCategoryName(child.name);
                setCategoryDesc((child as any).description || "Explore this premium collection.");
                return;
              }
            }
          }
        }
      }
    } else {
      setCategoryId(undefined);
      setCategoryName("All Collections");
      setCategoryDesc("Discover our complete range of premium fashion.");
    }
  }, [urlCategory, categories]);

  const { data, isLoading } = useStorefrontProducts({
    search: search || undefined,
    category_id: categoryId,
    category: urlCategory || undefined,
  });
  const products = data?.data || [];

  return (
    <div className="bg-[#F5F4FF] min-h-screen text-[#050315]">

      {/* ── Hero Banner ──────────────────────────────────────────── */}
      <div className="w-full bg-[#050315] relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <img
            src="https://images.unsplash.com/photo-1594938291221-94f18cbb5660?q=80&w=1600&auto=format&fit=crop"
            alt="Category Banner"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#050315] via-[#050315]/70 to-transparent" />
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 relative z-10 flex flex-col items-center text-center">
          <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold tracking-[0.2em] text-[#DEDCFF]/60 uppercase mb-3">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3 text-[#DEDCFF]/30" />
            <span className="text-white">{categoryName}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif-brand font-bold text-white tracking-tight mb-3 uppercase">
            {categoryName}
          </h1>
          <p className="text-[#DEDCFF]/70 max-w-xl text-xs sm:text-sm leading-relaxed">
            {categoryDesc}
          </p>
        </div>
      </div>

      {/* ── Filter Bar (full-width, horizontal) ─────────────────── */}
      <div style={{ backgroundColor: "#DEDCFF", borderBottom: "1px solid #C7C2F5" }} className="sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-3 py-3 overflow-x-auto [scrollbar-width:none]">

            {/* Search toggle */}
            <button
              onClick={() => setShowSearch(s => !s)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#C7C2F5] bg-white text-[10px] font-bold uppercase tracking-wider text-[#050315] shrink-0 hover:bg-[#F5F4FF] transition-colors"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Filter</span>
            </button>

            {/* Search input */}
            {showSearch && (
              <div className="relative shrink-0">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#57547A]" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={search}
                  autoFocus
                  onChange={e => setSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-[#C7C2F5] bg-white text-xs text-[#050315] outline-none focus:ring-2 focus:ring-[#050315]/20 w-40 sm:w-52 transition-all placeholder:text-[#57547A]/60"
                />
              </div>
            )}

            {/* Divider */}
            <div className="h-5 w-px bg-[#C7C2F5] shrink-0" />

            {/* "All" pill */}
            <button
              onClick={() => setCategoryId(undefined)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider transition-all whitespace-nowrap ${
                !categoryId
                  ? "bg-[#050315] text-[#DEDCFF]"
                  : "bg-white border border-[#C7C2F5] text-[#57547A] hover:border-[#050315] hover:text-[#050315]"
              }`}
            >
              All
            </button>

            {/* Category pills — subcategories only */}
            {categories?.flatMap((c: any) => {
              if (c.children && c.children.length > 0) return c.children;
              return c;
            }).filter((c: any, idx: number, self: any[]) => 
              self.findIndex((x: any) => x.id === c.id) === idx && 
              (c.parent_id || !categories?.some((p: any) => p.id !== c.id && (p.parent_id === c.id || c.children?.some((ch: any) => ch.id === p.id))))
            ).map((cat: any) => (
              <button
                key={cat.id}
                onClick={() => setCategoryId(cat.id)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider transition-all whitespace-nowrap ${
                  categoryId === cat.id
                    ? "bg-[#050315] text-[#DEDCFF]"
                    : "bg-white border border-[#C7C2F5] text-[#57547A] hover:border-[#050315] hover:text-[#050315]"
                }`}
              >
                {cat.name}
              </button>
            ))}

            {/* Product count on the right */}
            {!isLoading && (
              <span className="ml-auto shrink-0 text-[10px] font-bold text-[#57547A] whitespace-nowrap">
                {products.length} items
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Product Grid ─────────────────────────────────────────── */}
      <section style={{ backgroundColor: "#F5F4FF" }} className="pt-8 pb-16 md:pt-10 md:pb-24">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">

          {isLoading ? (
            /* Skeleton — same storefront-grid so skeletons = same size as real cards */
            <div className="storefront-grid" data-rows="5">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="flex flex-col space-y-3">
                  <div className="aspect-square animate-pulse bg-[#C7C2F5] rounded-2xl" />
                  <div className="h-3.5 w-2/3 animate-pulse bg-[#C7C2F5] rounded-md" />
                  <div className="h-3.5 w-1/3 animate-pulse bg-[#C7C2F5] rounded-md" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-[#57547A] space-y-4">
              <Search className="h-12 w-12 opacity-20" />
              <p className="text-sm font-medium">No products found matching your criteria.</p>
              <button
                onClick={() => { setSearch(""); setCategoryId(undefined); }}
                className="px-5 py-2 bg-[#050315] text-[#DEDCFF] rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-80 transition-opacity"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            /* ↓ Same storefront-grid class as homepage — identical card sizes */
            <div className="storefront-grid" data-rows="10">
              {products.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-[#050315]" /></div>}>
      <ProductsPageContent />
    </Suspense>
  );
}
