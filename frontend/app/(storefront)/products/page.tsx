"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useStorefrontProducts, useStorefrontCategories } from "@/lib/hooks/useStorefront";
import { useState, useEffect, useMemo, Suspense } from "react";
import { Search, Loader2, ChevronRight, SlidersHorizontal, Smartphone, X, ArrowUpDown } from "lucide-react";
import ProductCard from "@/components/storefront/ProductCard";
import { getImageUrl } from "@/lib/utils";
import {
  CategoryMedallionIcon,
  PASTEL_MEDALLION_CLASSES,
  resolveCategoryMedallionImage,
  sortSubcategoriesLatestFirst,
} from "@/components/storefront/CategoryMedallionIcon";

const SORT_OPTIONS = [
  { value: "", label: "Featured" },
  { value: "newest", label: "New Arrivals" },
  { value: "deals", label: "Best Deals" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const urlCategory = searchParams.get("category");
  const urlCategoryId = searchParams.get("category_id");
  const urlSearch = searchParams.get("search");
  const urlSort = searchParams.get("sort");

  const [search, setSearch] = useState(urlSearch || "");
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch || "");
  const [sort, setSort] = useState(urlSort || "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState<number | undefined>(
    urlCategoryId ? Number(urlCategoryId) : undefined
  );
  const [categoryName, setCategoryName] = useState<string>("All Cases & Accessories");
  const [categoryDesc, setCategoryDesc] = useState<string>(
    "Discover our complete range of precision-fit smartphone cases, lens protectors, chargers, and mobile accessories."
  );
  const [showSearch, setShowSearch] = useState(Boolean(urlSearch));

  const { data: categories } = useStorefrontCategories();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setSearch(urlSearch || "");
    setDebouncedSearch(urlSearch || "");
    setShowSearch(Boolean(urlSearch));
    setPage(1);
  }, [urlSearch]);

  useEffect(() => {
    setSort(urlSort || "");
    setPage(1);
  }, [urlSort]);

  useEffect(() => {
    setPage(1);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (urlCategoryId) {
      const parsedId = Number(urlCategoryId);
      if (!Number.isNaN(parsedId)) {
        setCategoryId(parsedId);
        const match = categories?.find((c: any) => c.id === parsedId);
        if (match) {
          setCategoryName(match.name);
          setCategoryDesc(`Explore our ${match.name} collection at Stylish Case BD.`);
        } else {
          setCategoryName("Category Collection");
          setCategoryDesc("Explore precision-fit smartphone covers and mobile accessories.");
        }
        return;
      }
    }

    if (urlCategory) {
      if (urlCategory === "new-arrivals") {
        setCategoryId(undefined);
        setCategoryName("New Arrivals");
        setCategoryDesc("The latest phone cases, MagSafe covers, and mobile accessories.");
        return;
      } else if (urlCategory === "deals") {
        setCategoryId(undefined);
        setCategoryName("Best Deals");
        setCategoryDesc("Top discounted smartphone cases and everyday mobile accessories.");
        return;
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
        setCategoryName(urlCategory.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()));
        setCategoryDesc("Explore our certified mobile accessories collection.");
      }

      if (categories?.length) {
        const norm = (s: string) =>
          s.toLowerCase().replace(/[\s&]+/g, "-").replace(/-+/g, "-").replace(/s$/, "");
        const target = norm(urlCategory);

        for (const cat of categories) {
          const slug = cat.name.toLowerCase().replace(/[\s&]+/g, "-").replace(/-+/g, "-");
          if (
            slug === urlCategory ||
            norm(slug) === target ||
            slug.startsWith(target) ||
            target.startsWith(norm(slug))
          ) {
            setCategoryId(cat.id);
            setCategoryName(cat.name);
            return;
          }
          if (cat.children) {
            for (const child of cat.children) {
              const childSlug = child.name.toLowerCase().replace(/[\s&]+/g, "-").replace(/-+/g, "-");
              if (
                childSlug === urlCategory ||
                norm(childSlug) === target ||
                childSlug.startsWith(target) ||
                target.startsWith(norm(childSlug))
              ) {
                setCategoryId(child.id);
                setCategoryName(child.name);
                return;
              }
            }
          }
        }
      }
    } else if (urlSort === "newest") {
      setCategoryId(undefined);
      setCategoryName("New Arrivals");
      setCategoryDesc("Freshly added smartphone cases, camera shields, and mobile tech.");
    } else if (urlSort === "deals" || urlSort === "price_asc") {
      setCategoryId(undefined);
      setCategoryName(urlSort === "deals" ? "Best Deals" : "Value Picks");
      setCategoryDesc("Great everyday prices on protective mobile accessories across Bangladesh.");
    } else {
      setCategoryId(undefined);
      setCategoryName("All Cases & Accessories");
      setCategoryDesc(
        "Discover our complete range of precision-fit smartphone cases, lens protectors, chargers, and mobile accessories."
      );
    }
  }, [urlCategory, urlCategoryId, urlSort, categories]);

  const effectiveSort =
    sort || (urlCategory === "new-arrivals" ? "newest" : urlCategory === "deals" ? "deals" : "");

  const parsedMinPrice = minPrice.trim() !== "" && !Number.isNaN(Number(minPrice)) ? Number(minPrice) : undefined;
  const parsedMaxPrice = maxPrice.trim() !== "" && !Number.isNaN(Number(maxPrice)) ? Number(maxPrice) : undefined;

  const { data, isLoading } = useStorefrontProducts({
    search: debouncedSearch.trim() || undefined,
    category_id: categoryId,
    category: !categoryId && urlCategory && !["new-arrivals", "deals"].includes(urlCategory) ? urlCategory : undefined,
    sort: effectiveSort || undefined,
    min_price: parsedMinPrice,
    max_price: parsedMaxPrice,
    in_stock: inStockOnly || undefined,
    page,
    per_page: 24,
  });

  const products = data?.data || [];
  const totalCount = (data?.meta as any)?.total ?? products.length;
  const lastPage = data?.meta?.last_page || 1;

  // Separate top-level Main Categories and derive the active Parent Category + its populated Subcategories (Latest Model First)
  const topLevelCategories = useMemo(
    () => (categories || []).filter((c: any) => !c.parent_id),
    [categories]
  );

  const activeCategoryObj = useMemo(() => {
    if (!categoryId || !categories?.length) return null;
    const direct = categories.find((c: any) => Number(c.id) === Number(categoryId));
    if (direct) return direct;
    for (const parent of categories) {
      const child = (parent.children || []).find((ch: any) => Number(ch.id) === Number(categoryId));
      if (child) return child;
    }
    return null;
  }, [categories, categoryId]);

  const activeParentCategory = useMemo(() => {
    if (!activeCategoryObj) return null;
    if (!activeCategoryObj.parent_id) return activeCategoryObj;
    return (
      (categories || []).find((c: any) => Number(c.id) === Number(activeCategoryObj.parent_id)) ||
      activeCategoryObj.parent ||
      null
    );
  }, [activeCategoryObj, categories]);

  // Show ONLY subcategories that actually have active products added, sorted Latest Model First
  const populatedSubcategories = useMemo(() => {
    if (!activeParentCategory) return [];
    const rawChildren: any[] =
      Array.isArray(activeParentCategory.children) && activeParentCategory.children.length > 0
        ? activeParentCategory.children
        : (categories || []).filter((c: any) => Number(c.parent_id) === Number(activeParentCategory.id));

    const withProducts = rawChildren.filter((sub: any) => {
      if (sub.active_products_count !== undefined && sub.active_products_count !== null) {
        return Number(sub.active_products_count) > 0;
      }
      return true;
    });

    return sortSubcategoriesLatestFirst(withProducts);
  }, [activeParentCategory, categories]);

  const allParentLabel = useMemo(() => {
    if (!activeParentCategory?.name) return "All Products";
    const nm = String(activeParentCategory.name).trim();
    if (/case$/i.test(nm)) return `All ${nm}s`;
    return `All ${nm}`;
  }, [activeParentCategory]);

  const updateUrlParams = (next: { category_id?: number; sort?: string; search?: string }) => {
    const qp = new URLSearchParams();
    if (next.category_id) qp.set("category_id", String(next.category_id));
    if (next.sort) qp.set("sort", next.sort);
    if (next.search?.trim()) qp.set("search", next.search.trim());
    const qs = qp.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  };

  const handleClearAll = () => {
    setCategoryId(undefined);
    setSearch("");
    setDebouncedSearch("");
    setSort("");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setPage(1);
    router.push("/products");
  };

  return (
    <div className="bg-[#F8F7F4] min-h-screen text-[#12231E] pb-24 md:pb-16">
      {/* ── Warm Sand Editorial Collection Banner + Subcategory Medallions ── */}
      <div className="w-full bg-gradient-to-r from-[#F1ECE1] via-[#E8E0D1] to-[#E4ECDC] border-b border-[#E4DDD0] py-7 sm:py-10">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#5A6B65] uppercase mb-2 flex-wrap justify-center">
            <Link href="/" className="hover:text-[#0E3A2F] transition-colors">
              Home
            </Link>
            {activeParentCategory && activeCategoryObj && activeCategoryObj.id !== activeParentCategory.id ? (
              <>
                <ChevronRight className="h-3 w-3 text-[#7B8B85]" />
                <button
                  type="button"
                  onClick={() => {
                    setCategoryId(activeParentCategory.id);
                    setCategoryName(activeParentCategory.name);
                    setCategoryDesc(`Explore our ${activeParentCategory.name} collection at Stylish Case BD.`);
                    setPage(1);
                    updateUrlParams({ category_id: activeParentCategory.id, sort: effectiveSort || undefined, search: search || undefined });
                  }}
                  className="hover:text-[#0E3A2F] transition-colors cursor-pointer uppercase"
                >
                  {activeParentCategory.name}
                </button>
              </>
            ) : null}
            <ChevronRight className="h-3 w-3 text-[#7B8B85]" />
            <span className="text-[#0E3A2F]">{categoryName}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#12231E] tracking-tight mb-2">
            {categoryName}
          </h1>
          <p className="text-[#465952] max-w-xl text-xs sm:text-sm leading-relaxed">
            {categoryDesc}
          </p>

          {/* ── Homepage-Style Subcategory Medallions (All {Parent} + Latest Models First) ── */}
          {activeParentCategory && populatedSubcategories.length > 0 && (
            <div className="w-full mt-6 pt-5 border-t border-[#D8D0C1]/70">
              <div className="flex items-start justify-start sm:justify-center gap-3.5 sm:gap-5 overflow-x-auto sm:flex-wrap pb-2 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {/* 1. First Medallion: "All {Parent Category}" with real studio image */}
                {(() => {
                  const isAllActive = Number(categoryId) === Number(activeParentCategory.id);
                  const allImg = resolveCategoryMedallionImage(activeParentCategory.name, {
                    isAll: true,
                    imageUrl: activeParentCategory.image_url ? getImageUrl(activeParentCategory.image_url) : null,
                  });
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryId(activeParentCategory.id);
                        setCategoryName(activeParentCategory.name);
                        setCategoryDesc(`Explore our ${activeParentCategory.name} collection at Stylish Case BD.`);
                        setPage(1);
                        updateUrlParams({
                          category_id: activeParentCategory.id,
                          sort: effectiveSort || undefined,
                          search: search || undefined,
                        });
                      }}
                      className="group flex flex-col items-center text-center shrink-0 w-[84px] sm:w-[98px] cursor-pointer focus:outline-none"
                    >
                      <div
                        className={`w-[70px] h-[70px] sm:w-[82px] sm:h-[82px] rounded-full overflow-hidden flex items-center justify-center transition-all duration-300 shadow-[0_6px_18px_rgba(14,58,47,0.10)] group-hover:-translate-y-1 bg-[#F5F3EE] ${
                          isAllActive
                            ? "ring-[2.5px] ring-[#0E3A2F] ring-offset-2 ring-offset-[#ECE5D8] scale-[1.04]"
                            : "ring-2 ring-white hover:ring-[#0E3A2F]/40"
                        }`}
                      >
                        {allImg ? (
                          <img
                            src={allImg}
                            alt={allParentLabel}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <CategoryMedallionIcon name={activeParentCategory.name} isAll />
                        )}
                      </div>
                      <span
                        className={`mt-2 text-[11px] sm:text-xs leading-tight line-clamp-2 transition-colors ${
                          isAllActive
                            ? "font-extrabold text-[#0E3A2F]"
                            : "font-semibold text-[#2E423B] group-hover:text-[#0E3A2F]"
                        }`}
                      >
                        {allParentLabel}
                      </span>
                    </button>
                  );
                })()}

                {/* 2. Populated Subcategory Medallions (Latest Model First — Real Studio Model Images) */}
                {populatedSubcategories.map((sub: any, idx: number) => {
                  const isSubActive = Number(categoryId) === Number(sub.id);
                  const pastelCls = PASTEL_MEDALLION_CLASSES[(idx + 1) % PASTEL_MEDALLION_CLASSES.length];
                  const medallionImg = resolveCategoryMedallionImage(sub.name, {
                    imageUrl: sub.image_url ? getImageUrl(sub.image_url) : null,
                    sampleImageUrl: sub.sample_image_url ? getImageUrl(sub.sample_image_url) : null,
                  });

                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setCategoryId(sub.id);
                        setCategoryName(sub.name);
                        setCategoryDesc(`Explore our ${sub.name} cases & accessories at Stylish Case BD.`);
                        setPage(1);
                        updateUrlParams({
                          category_id: sub.id,
                          sort: effectiveSort || undefined,
                          search: search || undefined,
                        });
                      }}
                      className="group flex flex-col items-center text-center shrink-0 w-[84px] sm:w-[98px] cursor-pointer focus:outline-none"
                    >
                      <div
                        className={`w-[70px] h-[70px] sm:w-[82px] sm:h-[82px] rounded-full overflow-hidden flex items-center justify-center transition-all duration-300 shadow-[0_6px_18px_rgba(14,58,47,0.10)] group-hover:-translate-y-1 ${
                          medallionImg ? "bg-[#F5F3EE]" : pastelCls
                        } ${
                          isSubActive
                            ? "ring-[2.5px] ring-[#0E3A2F] ring-offset-2 ring-offset-[#ECE5D8] scale-[1.04]"
                            : "ring-2 ring-white hover:ring-[#0E3A2F]/40"
                        }`}
                      >
                        {medallionImg ? (
                          <img
                            src={medallionImg}
                            alt={sub.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <CategoryMedallionIcon name={sub.name} />
                        )}
                      </div>
                      <span
                        className={`mt-2 text-[11px] sm:text-xs leading-tight line-clamp-2 transition-colors ${
                          isSubActive
                            ? "font-extrabold text-[#0E3A2F]"
                            : "font-semibold text-[#2E423B] group-hover:text-[#0E3A2F]"
                        }`}
                      >
                        {sub.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Sticky Filter & Sort Bar ── */}
      <div className="sticky top-[88px] sm:top-[106px] lg:top-[154px] z-30 bg-white/95 backdrop-blur-md border-b border-[#E7E5DF] shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-2.5 py-3 overflow-x-auto [scrollbar-width:none]">
            {/* Search toggle */}
            <button
              type="button"
              onClick={() => setShowSearch((s) => !s)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                showSearch || search
                  ? "border-[#0E3A2F] bg-[#E6F1ED] text-[#0E3A2F]"
                  : "border-[#E0DDD5] bg-[#F8F7F4] text-[#12231E] hover:border-[#0E3A2F]"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#0E3A2F]" />
              <span className="hidden sm:inline">Search</span>
            </button>

            {/* Search input */}
            {showSearch && (
              <div className="relative shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#7B8B85]" />
                <input
                  type="text"
                  placeholder="Model, case, charger..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 pr-7 py-1.5 rounded-full border border-[#E0DDD5] bg-white text-xs text-[#12231E] outline-none focus:border-[#0E3A2F] w-44 sm:w-56 transition-all"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7B8B85] hover:text-[#12231E] cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            <div className="h-4 w-px bg-[#E0DDD5] shrink-0" />

            {/* "All" pill */}
            <button
              type="button"
              onClick={() => {
                setCategoryId(undefined);
                setCategoryName("All Cases & Accessories");
                setCategoryDesc("Discover our complete range of precision-fit smartphone cases, lens protectors, chargers, and mobile accessories.");
                setPage(1);
                updateUrlParams({ sort: effectiveSort || undefined, search: search || undefined });
              }}
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                !categoryId
                  ? "bg-[#0E3A2F] text-white shadow-sm"
                  : "bg-[#F8F7F4] border border-[#E0DDD5] text-[#465952] hover:border-[#0E3A2F] hover:text-[#0E3A2F]"
              }`}
            >
              All
            </button>

            {/* Main Category pills (subcategories appear as rich medallions inside the banner above) */}
            {topLevelCategories.map((cat: any) => {
              const isParentSelected =
                Number(categoryId) === Number(cat.id) ||
                Number(activeParentCategory?.id) === Number(cat.id);
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => {
                    setCategoryId(cat.id);
                    setCategoryName(cat.name);
                    setCategoryDesc(`Explore our ${cat.name} collection at Stylish Case BD.`);
                    setPage(1);
                    updateUrlParams({ category_id: cat.id, sort: effectiveSort || undefined, search: search || undefined });
                  }}
                  className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    isParentSelected
                      ? "bg-[#0E3A2F] text-white shadow-sm"
                      : "bg-[#F8F7F4] border border-[#E0DDD5] text-[#465952] hover:border-[#0E3A2F] hover:text-[#0E3A2F]"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}

            {/* Right Sort Dropdown, Filter Toggle & Count */}
            <div className="ml-auto flex items-center gap-2 shrink-0 pl-2">
              <button
                type="button"
                onClick={() => setShowFilters((f) => !f)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                  showFilters || parsedMinPrice !== undefined || parsedMaxPrice !== undefined || inStockOnly
                    ? "border-[#0E3A2F] bg-[#E6F1ED] text-[#0E3A2F]"
                    : "border-[#E0DDD5] bg-[#F8F7F4] text-[#12231E] hover:border-[#0E3A2F]"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filter</span>
              </button>
              <div className="relative flex items-center">
                <ArrowUpDown className="h-3.5 w-3.5 text-[#5A6B65] absolute left-3 pointer-events-none" />
                <select
                  aria-label="Sort products"
                  value={effectiveSort}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSort(val);
                    setPage(1);
                    updateUrlParams({ category_id: categoryId, sort: val || undefined, search: search || undefined });
                  }}
                  className="pl-8 pr-7 py-1.5 rounded-full border border-[#E0DDD5] bg-[#F8F7F4] hover:border-[#0E3A2F] text-xs font-semibold text-[#12231E] outline-none cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {!isLoading && (
                <span className="hidden sm:inline text-xs font-semibold text-[#5A6B65] whitespace-nowrap">
                  {totalCount} {totalCount === 1 ? "Product" : "Products"}
                </span>
              )}
            </div>
          </div>

          {/* Expandable Price Range & In-Stock Filter Row */}
          {showFilters && (
            <div className="flex flex-wrap items-center gap-3 py-3 border-t border-[#EAE8E2] text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[#5A6B65]">Price (৳):</span>
                <input
                  type="number"
                  min={0}
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
                  className="w-20 px-2.5 py-1.5 rounded-full border border-[#E0DDD5] bg-[#F8F7F4] text-[#12231E] outline-none focus:border-[#0E3A2F] focus:bg-white"
                />
                <span className="text-[#7B8B85]">–</span>
                <input
                  type="number"
                  min={0}
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
                  className="w-20 px-2.5 py-1.5 rounded-full border border-[#E0DDD5] bg-[#F8F7F4] text-[#12231E] outline-none focus:border-[#0E3A2F] focus:bg-white"
                />
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer select-none px-3 py-1.5 rounded-full border border-[#E0DDD5] bg-[#F8F7F4] hover:border-[#0E3A2F]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => { setInStockOnly(e.target.checked); setPage(1); }}
                  className="accent-[#0E3A2F] rounded"
                />
                <span className="font-semibold text-[#12231E]">In Stock Only</span>
              </label>
            </div>
          )}
        </div>
      </div>

      {/* ── Active Search / Filter Indicator ── */}
      {(search.trim() || categoryId || effectiveSort || parsedMinPrice !== undefined || parsedMaxPrice !== undefined || inStockOnly) && (
        <div className="max-w-[1400px] mx-auto px-3.5 sm:px-6 lg:px-8 pt-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {search.trim() && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E0DDD5] text-[#12231E] font-medium">
                <span>
                  Search: <strong className="text-[#0E3A2F]">&ldquo;{search.trim()}&rdquo;</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setDebouncedSearch("");
                    updateUrlParams({ category_id: categoryId, sort: effectiveSort || undefined });
                  }}
                  className="text-[#5A6B65] hover:text-[#D9534F] cursor-pointer"
                  aria-label="Remove search filter"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )}
            {effectiveSort && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E0DDD5] text-[#12231E] font-medium">
                <span>
                  Sort:{" "}
                  <strong className="text-[#0E3A2F]">
                    {SORT_OPTIONS.find((o) => o.value === effectiveSort)?.label || effectiveSort}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSort("");
                    updateUrlParams({ category_id: categoryId, search: search || undefined });
                  }}
                  className="text-[#5A6B65] hover:text-[#D9534F] cursor-pointer"
                  aria-label="Remove sort"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )}
            {(parsedMinPrice !== undefined || parsedMaxPrice !== undefined) && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E0DDD5] text-[#12231E] font-medium">
                <span>
                  Price: <strong className="text-[#0E3A2F]">৳{parsedMinPrice ?? 0} – ৳{parsedMaxPrice ?? "∞"}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => { setMinPrice(""); setMaxPrice(""); }}
                  className="text-[#5A6B65] hover:text-[#D9534F] cursor-pointer"
                  aria-label="Remove price filter"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )}
            {inStockOnly && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E0DDD5] text-[#12231E] font-medium">
                <strong className="text-[#0E3A2F]">In Stock Only</strong>
                <button
                  type="button"
                  onClick={() => setInStockOnly(false)}
                  className="text-[#5A6B65] hover:text-[#D9534F] cursor-pointer"
                  aria-label="Remove in-stock filter"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={handleClearAll}
              className="text-[#0E3A2F] hover:underline font-semibold ml-1 cursor-pointer"
            >
              Reset all
            </button>
          </div>
        </div>
      )}

      {/* ── Product Grid ── */}
      <section className="pt-5 pb-16 md:pt-7 md:pb-20">
        <div className="max-w-[1400px] mx-auto px-3.5 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-[3/4] animate-pulse bg-[#EAE8E2] rounded-2xl" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16 px-6 bg-white rounded-3xl border border-[#EAE8E2] space-y-2.5">
              <div className="w-12 h-12 rounded-full bg-[#E6F1ED] text-[#0E3A2F] flex items-center justify-center mx-auto">
                <Smartphone className="h-6 w-6" />
              </div>
              <p className="font-serif text-base sm:text-lg font-bold text-[#12231E]">
                {search.trim()
                  ? `No accessories matched "${search.trim()}"`
                  : "No mobile accessories found in this collection."}
              </p>
              <p className="text-xs sm:text-sm text-[#5A6B65] max-w-md mx-auto">
                Try searching another phone model or clear your active filters to browse all available accessories.
              </p>
              <button
                type="button"
                onClick={handleClearAll}
                className="mt-3 px-6 py-2.5 rounded-full bg-[#0E3A2F] text-white text-xs font-semibold hover:bg-[#0A2B23] transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                {products.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {lastPage > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="px-4 py-2 rounded-full border border-[#E0DDD5] bg-white text-xs font-semibold text-[#12231E] hover:border-[#0E3A2F] disabled:opacity-40 cursor-pointer transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-semibold text-[#5A6B65]">
                    Page {page} of {lastPage}
                  </span>
                  <button
                    type="button"
                    disabled={page >= lastPage}
                    onClick={() => {
                      setPage((p) => Math.min(lastPage, p + 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="px-4 py-2 rounded-full border border-[#E0DDD5] bg-white text-xs font-semibold text-[#12231E] hover:border-[#0E3A2F] disabled:opacity-40 cursor-pointer transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#0E3A2F]" />
        </div>
      }
    >
      <ProductsPageContent />
    </Suspense>
  );
}
