"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useStorefrontProducts, useStorefrontCategories } from "@/lib/hooks/useStorefront";
import { useState, useEffect, Suspense } from "react";
import { Search, Loader2, ChevronRight, SlidersHorizontal, Smartphone } from "lucide-react";
import ProductCard from "@/components/storefront/ProductCard";

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category");
  const urlCategoryId = searchParams.get("category_id");
  const urlSearch = searchParams.get("search");

  const [search, setSearch] = useState(urlSearch || "");
  const [categoryId, setCategoryId] = useState<number | undefined>(
    urlCategoryId ? Number(urlCategoryId) : undefined
  );
  const [categoryName, setCategoryName] = useState<string>("All Cases & Accessories");
  const [categoryDesc, setCategoryDesc] = useState<string>("Discover our complete range of premium smartphone cases, chargers, and mobile accessories.");
  const [showSearch, setShowSearch] = useState(false);

  const { data: categories } = useStorefrontCategories();

  useEffect(() => {
    if (urlSearch) {
      setSearch(urlSearch);
    }
  }, [urlSearch]);

  useEffect(() => {
    if (urlCategoryId) {
      const parsedId = Number(urlCategoryId);
      if (!Number.isNaN(parsedId)) {
        setCategoryId(parsedId);
        const match = categories?.find((c: any) => c.id === parsedId);
        if (match) {
          setCategoryName(match.name);
          setCategoryDesc(`Explore our ${match.name} collection at Stylish Case BD.`);
        }
        return;
      }
    }
    if (urlCategory) {
      if (urlCategory === "new-arrivals") {
        setCategoryName("New Arrivals");
        setCategoryDesc("The latest phone cases and high-tech accessories.");
      } else if (urlCategory === "iphone-case") {
        setCategoryName("iPhone Cases");
        setCategoryDesc("Precision-fit luxury cases, MagSafe covers, and camera protection for iPhone.");
      } else if (urlCategory === "samsung-case") {
        setCategoryName("Samsung Cases");
        setCategoryDesc("Shockproof drop-tested cases and carbon fiber covers for Samsung Galaxy.");
      } else if (urlCategory === "charger") {
        setCategoryName("Chargers & Power");
        setCategoryDesc("GaN fast charging adapters and durable cables.");
      } else if (urlCategory === "lens-protector") {
        setCategoryName("Lens Protectors");
        setCategoryDesc("9H sapphire scratch-resistant camera lens shields.");
      } else if (urlCategory === "glass-protector") {
        setCategoryName("Glass Protectors");
        setCategoryDesc("Edge-to-edge tempered glass and privacy screen guards.");
      } else {
        setCategoryName(urlCategory.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase()));
        setCategoryDesc("Explore our certified mobile accessories collection.");
      }

      if (categories?.length) {
        const norm = (s: string) => s.toLowerCase().replace(/[\s&]+/g, "-").replace(/-+/g, "-").replace(/s$/, "");
        const target = norm(urlCategory);

        for (const cat of categories) {
          const slug = cat.name.toLowerCase().replace(/[\s&]+/g, "-").replace(/-+/g, "-");
          if (slug === urlCategory || norm(slug) === target || slug.startsWith(target) || target.startsWith(norm(slug))) {
            setCategoryId(cat.id);
            setCategoryName(cat.name);
            return;
          }
          if (cat.children) {
            for (const child of cat.children) {
              const childSlug = child.name.toLowerCase().replace(/[\s&]+/g, "-").replace(/-+/g, "-");
              if (childSlug === urlCategory || norm(childSlug) === target || childSlug.startsWith(target) || target.startsWith(norm(childSlug))) {
                setCategoryId(child.id);
                setCategoryName(child.name);
                return;
              }
            }
          }
        }
      }
    } else {
      setCategoryId(undefined);
      setCategoryName("All Cases & Accessories");
      setCategoryDesc("Discover our complete range of premium smartphone cases, chargers, and mobile accessories.");
    }
  }, [urlCategory, urlCategoryId, categories]);

  const { data, isLoading } = useStorefrontProducts({
    search: search || undefined,
    category_id: categoryId,
    category: urlCategory || undefined,
  });
  const products = data?.data || [];

  return (
    <div className="bg-white min-h-screen text-neutral-900">

      {/* ── Hero Banner ── */}
      <div className="w-full bg-black text-white relative overflow-hidden py-10 lg:py-14 border-b border-neutral-800">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center text-center">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3 text-neutral-600" />
            <span className="text-white">{categoryName}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white tracking-tight mb-2">
            {categoryName}
          </h1>
          <p className="text-neutral-400 max-w-xl text-xs sm:text-sm leading-relaxed">
            {categoryDesc}
          </p>
        </div>
      </div>

      {/* ── Filter Bar ── */}
      <div className="sticky top-14 sm:top-16 z-30 bg-neutral-50 border-b border-neutral-200 shadow-xs">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-3 py-2.5 overflow-x-auto [scrollbar-width:none]">

            {/* Search toggle */}
            <button
              onClick={() => setShowSearch(s => !s)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-bold uppercase tracking-wider text-neutral-900 shrink-0 hover:bg-neutral-100 transition-colors"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
            </button>

            {/* Search input */}
            {showSearch && (
              <div className="relative shrink-0">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Filter by phone model..."
                  value={search}
                  autoFocus
                  onChange={e => setSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#e8590c]/20 w-44 sm:w-56 transition-all"
                />
              </div>
            )}

            <div className="h-4 w-px bg-neutral-300 shrink-0" />

            {/* "All" pill */}
            <button
              onClick={() => setCategoryId(undefined)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                !categoryId
                  ? "bg-[#e8590c] text-white shadow-xs"
                  : "bg-white border border-neutral-300 text-neutral-700 hover:border-neutral-900"
              }`}
            >
              All
            </button>

            {/* Category pills */}
            {categories?.map((cat: any) => (
              <button
                key={cat.id}
                onClick={() => setCategoryId(cat.id)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                  categoryId === cat.id
                    ? "bg-[#e8590c] text-white shadow-xs"
                    : "bg-white border border-neutral-300 text-neutral-700 hover:border-neutral-900"
                }`}
              >
                {cat.name}
              </button>
            ))}

            {!isLoading && (
              <span className="ml-auto shrink-0 text-xs font-semibold text-neutral-500 whitespace-nowrap">
                {products.length} Products
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Product Grid (2-Column Mobile / 4-Column Desktop) ── */}
      <section className="pt-6 pb-16 md:pt-8 md:pb-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-[3/4] animate-pulse bg-neutral-100 rounded-xl" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16 bg-neutral-50 rounded-xl border border-neutral-200">
              <Smartphone className="h-10 w-10 text-neutral-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-neutral-600">No mobile accessories found in this collection.</p>
              <button
                onClick={() => { setCategoryId(undefined); setSearch(""); }}
                className="mt-3 text-xs font-bold text-[#e8590c] hover:underline"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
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
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-800" />
      </div>
    }>
      <ProductsPageContent />
    </Suspense>
  );
}
