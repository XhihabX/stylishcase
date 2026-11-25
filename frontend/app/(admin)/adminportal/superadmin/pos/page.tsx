"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import {
  usePosSession,
  useOpenSession,
  useCloseSession,
  useSearchVariants,
  usePosCheckout,
} from "@/lib/hooks/usePos";
import { useProducts, useProductCategories } from "@/lib/hooks/useProducts";
import { useLocationsList } from "@/lib/hooks/useLocations";
import { formatCurrency, getImageUrl, formatApiErrorMessage } from "@/lib/utils";
import type { Product, ProductVariant } from "@/lib/api/products";
import {
  ScanBarcode,
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  DollarSign,
  Store,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShoppingCart,
  User,
  Phone,
  Tag,
  RefreshCw,
  Receipt,
  CreditCard,
  Smartphone,
  Wallet,
  Camera,
} from "lucide-react";
import { posApi } from "@/lib/api/pos";

// ── Types ─────────────────────────────────────────────────────────────────────

interface CartItem {
  variant_id: number;
  product_id: number;
  product_name: string;
  variant_name: string;
  sku: string;
  barcode: string | null;
  base_price: number;
  unit_price: number;
  quantity: number;
  image_url: string;
  max_stock: number;
}

// ── POS Page Component ────────────────────────────────────────────────────────

export default function PosPage() {
  const barcodeInputRef = useRef<HTMLInputElement>(null);
  
  // Register session
  const { data: currentSession, isLoading: sessionLoading } = usePosSession();
  const openSessionMutation = useOpenSession();
  const closeSessionMutation = useCloseSession(currentSession?.id || 0);

  // Locations & Catalog
  const { data: locations = [] } = useLocationsList();
  const { data: categoriesData } = useProductCategories();
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [manualSearch, setManualSearch] = useState("");
  
  const { data: productsData, isLoading: productsLoading } = useProducts({
    search: manualSearch || undefined,
    category_id: selectedCategoryId || undefined,
    status: "active",
    per_page: 50,
  });

  // Barcode search state
  const [barcodeInput, setBarcodeInput] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discountTotal, setDiscountTotal] = useState<number>(0);
  const [discountPercentage, setDiscountPercentage] = useState<number | "">("");
  const [customerName, setCustomerName] = useState("Walk-in Customer");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "bkash" | "nagad" | "rocket">("cash");
  const [cashTendered, setCashTendered] = useState<number | "">("");

  // Modals state
  const [showOpenRegisterModal, setShowOpenRegisterModal] = useState(false);
  const [showCloseRegisterModal, setShowCloseRegisterModal] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<any | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Form states for register modal
  const [openLocationId, setOpenLocationId] = useState<number>(0);
  const [openTerminalName, setOpenTerminalName] = useState("Main Counter");
  const [openingBalance, setOpeningBalance] = useState<number>(0);

  // Form state for close register
  const [countedCash, setCountedCash] = useState<number>(0);

  const checkoutMutation = usePosCheckout();

  // Auto-focus barcode input on mount and keep focus
  useEffect(() => {
    barcodeInputRef.current?.focus();
  }, []);

  // Update default location for open register when locations load
  useEffect(() => {
    if (locations.length > 0 && !openLocationId) {
      setOpenLocationId(locations[0].id);
    }
  }, [locations, openLocationId]);

  // Session logic bypassed: POS is always open
  useEffect(() => {
    setShowOpenRegisterModal(false);
  }, [sessionLoading, currentSession]);

  // Toast clear timeout
  useEffect(() => {
    if (scanMessage) {
      const timer = setTimeout(() => setScanMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [scanMessage]);

  // Calculate cart totals: Base Regular Subtotal vs Discounted Selling Subtotal
  const baseSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.base_price || item.unit_price) * item.quantity, 0);
  }, [cart]);

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
  }, [cart]);

  const grandTotal = useMemo(() => {
    return Math.max(0, subtotal - (Number(discountTotal) || 0));
  }, [subtotal, discountTotal]);

  const changeDue = useMemo(() => {
    if (paymentMethod !== "cash" || typeof cashTendered !== "number") return 0;
    return Math.max(0, cashTendered - grandTotal);
  }, [paymentMethod, cashTendered, grandTotal]);

  // ── Two-Way Synchronization Handlers ────────────────────────────────────────

  // When Cash Tendered / Customer Payment Amount is entered
  const handleCashTenderedChange = (val: number | "") => {
    setCashTendered(val);
    if (typeof val === "number" && val >= 0 && subtotal > 0) {
      if (val < subtotal) {
        const discAmt = subtotal - val;
        setDiscountTotal(discAmt);
        const pct = Math.round((discAmt / subtotal) * 100 * 10) / 10;
        setDiscountPercentage(pct);
      } else {
        setDiscountTotal(0);
        setDiscountPercentage(0);
      }
    }
  };

  // When Discount Percentage % is entered
  const handleDiscountPercentageChange = (val: number | "") => {
    setDiscountPercentage(val);
    if (typeof val === "number" && val >= 0 && subtotal > 0) {
      const discAmt = Math.round((subtotal * (val / 100)) * 100) / 100;
      setDiscountTotal(discAmt);
      const granted = Math.max(0, subtotal - discAmt);
      if (paymentMethod === "cash") {
        setCashTendered(granted);
      }
    } else if (val === "" || val === 0) {
      setDiscountTotal(0);
      if (paymentMethod === "cash") {
        setCashTendered(subtotal);
      }
    }
  };

  // ── Cart Helper Functions ───────────────────────────────────────────────────

  const addToCartFromVariant = (variant: ProductVariant, product: Product) => {
    const rawBase = Number(variant.price || product.base_price || 0);
    const effectivePrice = Number(variant.effective_price || variant.discount_price || product.discount_price || rawBase);
    const basePrice = rawBase > 0 ? rawBase : effectivePrice;
    const variantLabel = [variant.size, variant.color].filter(Boolean).join(" / ") || "Standard";
    const imageUrl = getImageUrl(product.images?.[0] || product.primary_image || product.image_url);

    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.variant_id === variant.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      }
      return [
        ...prev,
        {
          variant_id: variant.id,
          product_id: product.id,
          product_name: product.name,
          variant_name: variantLabel,
          sku: variant.sku,
          barcode: variant.barcode || null,
          base_price: basePrice,
          unit_price: effectivePrice,
          quantity: 1,
          image_url: imageUrl,
          max_stock: variant.stocks?.[0]?.quantity ?? 999,
        },
      ];
    });

    setScanMessage({
      type: "success",
      text: `Added: ${product.name} (${variantLabel})`,
    });
  };

  const updateQuantity = (variant_id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.variant_id === variant_id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeFromCart = (variant_id: number) => {
    setCart((prev) => prev.filter((item) => item.variant_id !== variant_id));
  };

  // Multi-variant selector modal state
  const [variantSelectorProduct, setVariantSelectorProduct] = useState<any | null>(null);
  const [variantSelectorList, setVariantSelectorList] = useState<ProductVariant[]>([]);
  const [showVariantSelectorModal, setShowVariantSelectorModal] = useState(false);

  // Mobile camera scanner state
  const [showCameraScanner, setShowCameraScanner] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      if (!navigator?.mediaDevices?.getUserMedia) {
        alert("Camera API is not supported on this device or browser.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      mediaStreamRef.current = stream;
      setShowCameraScanner(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 100);
    } catch (err: any) {
      alert("Camera permission denied or camera unavailable: " + (err.message || err));
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setShowCameraScanner(false);
  };

  const [manualCameraCode, setManualCameraCode] = useState("");

  // Live Camera Barcode Detector Loop
  useEffect(() => {
    let intervalId: any = null;
    let isProcessing = false;

    if (showCameraScanner) {
      intervalId = setInterval(async () => {
        if (!videoRef.current || isProcessing) return;
        isProcessing = true;
        try {
          // Native browser BarcodeDetector API (Android Chrome / Safari iOS 17+)
          if ("BarcodeDetector" in window) {
            // @ts-ignore
            const detector = new window.BarcodeDetector({
              formats: ["code_128", "ean_13", "ean_8", "qr_code", "upc_a", "upc_e", "code_39"],
            });
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes && barcodes.length > 0) {
              const scannedCode = barcodes[0].rawValue;
              if (scannedCode) {
                if (navigator.vibrate) navigator.vibrate(100);
                stopCamera();
                handleBarcodeSubmit(undefined, scannedCode);
              }
            }
          }
        } catch (err) {
          // Silent frame parsing error
        } finally {
          isProcessing = false;
        }
      }, 300);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [showCameraScanner]);

  // Hotkey F2 listener to auto-focus hardware scanner input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        barcodeInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // ── Barcode Scanner Submit (Hardware & Camera & Search) ──────────────────────

  const handleBarcodeSubmit = async (e?: React.FormEvent, rawCode?: string) => {
    if (e) e.preventDefault();
    const query = (rawCode || barcodeInput).trim();
    if (!query) return;

    setIsScanning(true);
    setScanMessage(null);

    try {
      const results = await posApi.searchVariants(query);
      if (results && results.length > 0) {
        if (results.length === 1) {
          if (results[0].product) {
            addToCartFromVariant(results[0], results[0].product);
          } else {
            setScanMessage({ type: "error", text: "Product details missing for scanned item." });
          }
        } else {
          // Multiple size/color variants match! Popup selector modal
          setVariantSelectorProduct(results[0].product || null);
          setVariantSelectorList(results);
          setShowVariantSelectorModal(true);
        }
      } else {
        setScanMessage({ type: "error", text: `No item found matching barcode/SKU "${query}"` });
      }
    } catch (err) {
      setScanMessage({ type: "error", text: "Error scanning barcode. Please try again." });
    } finally {
      setIsScanning(false);
      setBarcodeInput("");
      barcodeInputRef.current?.focus();
    }
  };

  // ── Checkout Action ─────────────────────────────────────────────────────────

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setErrorMessage("Cart is empty. Add items before checking out.");
      return;
    }
    // Bypass currentSession check
    if (paymentMethod === "cash" && typeof cashTendered === "number" && cashTendered < grandTotal) {
      setErrorMessage(`Insufficient cash tendered. Total is ${formatCurrency(grandTotal)}, but received ${formatCurrency(cashTendered)}.`);
      return;
    }

    setErrorMessage("");
    try {
      const payload = {
        items: cart.map((i) => ({ variant_id: i.variant_id, quantity: i.quantity })),
        payment_method: paymentMethod,
        discount_total: Number(discountTotal) || 0,
        customer_name: customerName,
        customer_phone: customerPhone || undefined,
      };

      const orderData = await checkoutMutation.mutateAsync(payload);

      // Save order data for print modal preview
      setReceiptOrder(orderData);

      // Reset Cart
      setCart([]);
      setDiscountTotal(0);
      setCashTendered("");
      setCustomerName("Walk-in Customer");
      setCustomerPhone("");
      setErrorMessage("");
    } catch (err: any) {
      setErrorMessage(formatApiErrorMessage(err));
    }
  };

  // ── Open Session Action ──────────────────────────────────────────────────────

  const handleOpenSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!openLocationId) return;

    try {
      await openSessionMutation.mutateAsync({
        location_id: openLocationId,
        terminal_name: openTerminalName,
        opening_balance: Number(openingBalance) || 0,
      });
      setShowOpenRegisterModal(false);
    } catch (err: any) {
      setErrorMessage(formatApiErrorMessage(err));
    }
  };

  // ── Close Session Action ─────────────────────────────────────────────────────

  const handleCloseSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await closeSessionMutation.mutateAsync({
        closing_balance_counted: Number(countedCash) || 0,
      });
      setShowCloseRegisterModal(false);
    } catch (err: any) {
      setErrorMessage(formatApiErrorMessage(err));
    }
  };

  // Quick tender cash buttons
  const setQuickCash = (amount: number) => {
    setCashTendered(amount);
  };

  return (
    <div className="space-y-4 max-w-[1700px] mx-auto pb-12 animate-fade-in select-none">
      {/* ── Top Header & Register Telemetry Bar ── */}
      <div className="admin-glass-header flex flex-col md:flex-row md:items-center justify-between gap-4 py-3 px-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Store className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              POS Counter Sales Terminal
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono font-medium">
                ● LIVE
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              Fast barcode scanning, counter billing, stock deduction & thermal receipt printing
            </p>
          </div>
        </div>

        {/* Register Telemetry Controls Bypassed */}
      </div>

      {/* ── Main POS Workspace Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ── LEFT PANEL: Barcode Scanner & Product Catalog (7 Columns) ── */}
        <div className="lg:col-span-7 space-y-4">
          {/* Barcode Scanner Bar */}
          <form onSubmit={handleBarcodeSubmit} className="admin-glass-card p-4 relative">
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <ScanBarcode className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-indigo-400 animate-pulse" />
                <input
                  ref={barcodeInputRef}
                  type="text"
                  placeholder="Scan product barcode or type SKU + press Enter..."
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-black/50 border-2 border-indigo-500/40 text-sm font-mono text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={isScanning || !barcodeInput.trim()}
                className="admin-btn-primary py-3 px-5 text-sm shrink-0"
              >
                {isScanning ? <Loader2 className="h-4 w-4 animate-spin" /> : "Scan Item"}
              </button>
              <button
                type="button"
                onClick={startCamera}
                className="admin-btn-secondary py-3 px-3.5 text-xs shrink-0 flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 border-indigo-500/40 hover:bg-indigo-500 hover:text-white"
                title="Open Camera Barcode Scanner"
              >
                <Camera className="h-4 w-4" />
                <span className="hidden sm:inline">Camera</span>
              </button>
            </div>

            {/* Scan Toast Feedback Banner */}
            {scanMessage && (
              <div
                className={`mt-3 p-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 animate-fade-in ${
                  scanMessage.type === "success"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "bg-red-500/20 text-red-300 border border-red-500/30"
                }`}
              >
                {scanMessage.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                )}
                {scanMessage.text}
              </div>
            )}
          </form>

          {/* Manual Filter Controls */}
          <div className="admin-glass-card p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search text */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter products manually by name..."
                  value={manualSearch}
                  onChange={(e) => setManualSearch(e.target.value)}
                  className="admin-input w-full pl-10 pr-4 py-2 text-xs"
                />
              </div>
            </div>

            {/* Category Filter Chips */}
            {categoriesData && categoriesData.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId(null)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedCategoryId === null
                      ? "bg-indigo-600 text-white"
                      : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  All Items
                </button>
                {categoriesData.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      selectedCategoryId === cat.id
                        ? "bg-indigo-600 text-white"
                        : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Catalog Grid */}
          <div className="admin-glass-card p-4 min-h-[420px] max-h-[600px] overflow-y-auto">
            {productsLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-44 rounded-xl bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : !productsData?.data?.length ? (
              <div className="flex flex-col items-center justify-center h-64 text-center text-slate-400">
                <ShoppingCart className="h-10 w-10 text-slate-600 mb-2" />
                <p className="text-sm font-medium">No matching products found</p>
                <p className="text-xs text-slate-500 mt-1">Try changing your search or category filter</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {productsData.data.map((product) => {
                  const variants = product.variants || [];
                  const primaryImage = getImageUrl(product.images?.[0] || product.image_url);

                  return (
                    <div
                      key={product.id}
                      className="group relative bg-black/40 border border-white/[0.08] hover:border-indigo-500/50 rounded-xl p-3 flex flex-col justify-between transition-all hover:shadow-lg hover:shadow-indigo-500/10"
                    >
                      <div>
                        {/* Thumbnail */}
                        <div className="w-full h-28 rounded-lg bg-black/60 overflow-hidden mb-2 relative">
                          <img
                            src={primaryImage}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "/placeholder-case.svg";
                            }}
                          />
                          <span className="absolute top-1.5 right-1.5 text-[10px] font-bold px-2 py-0.5 rounded bg-black/80 text-indigo-300 font-mono">
                            {formatCurrency(Number(product.discount_price || product.base_price || 0))}
                          </span>
                        </div>

                        {/* Title */}
                        <h4 className="text-xs font-semibold text-white line-clamp-1 group-hover:text-indigo-300 transition-colors">
                          {product.name}
                        </h4>
                      </div>

                      {/* Variants Picker Buttons */}
                      <div className="mt-2 pt-2 border-t border-white/5 space-y-1.5">
                        {variants.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {variants.map((v) => {
                              const vLabel = [v.size, v.color].filter(Boolean).join("/") || "Default";
                              return (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() => addToCartFromVariant(v, product)}
                                  className="text-[10px] font-bold px-2 py-1 rounded bg-indigo-500/20 text-indigo-300 hover:bg-indigo-600 hover:text-white border border-indigo-500/30 transition-all active:scale-95"
                                >
                                  {vLabel}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              addToCartFromVariant(
                                {
                                  id: product.id,
                                  product_id: product.id,
                                  sku: product.id.toString(),
                                  price: Number(product.base_price),
                                  effective_price: Number(product.discount_price || product.base_price),
                                  is_active: true,
                                } as any,
                                product
                              )
                            }
                            className="w-full text-xs font-semibold py-1 rounded bg-indigo-600 text-white hover:bg-indigo-500 transition-colors"
                          >
                            + Add to Cart
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT PANEL: Live Order Cart & Billing (5 Columns) ── */}
        <div className="lg:col-span-5 space-y-4">
          <div className="admin-glass-card p-4 space-y-4 flex flex-col justify-between min-h-[600px]">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-indigo-400" />
                Current Cart ({cart.reduce((sum, i) => sum + i.quantity, 0)} items)
              </h3>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="text-xs text-red-400 hover:text-red-300 font-medium flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear All
                </button>
              )}
            </div>

            {/* Error Message Box */}
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium whitespace-pre-line">
                {errorMessage}
              </div>
            )}

            {/* Items List */}
            <div className="flex-1 overflow-y-auto space-y-2 max-h-[260px] pr-1">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-slate-500 text-center">
                  <ScanBarcode className="h-10 w-10 text-slate-600 mb-2 animate-bounce" />
                  <p className="text-xs font-semibold">Cart is empty</p>
                  <p className="text-[11px] text-slate-500">Scan a barcode or select items from the product grid</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.variant_id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/5 hover:border-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={item.image_url}
                        alt={item.product_name}
                        className="w-10 h-10 rounded-lg object-cover bg-black/50 shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/placeholder-case.svg";
                        }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{item.product_name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {item.variant_name} • {formatCurrency(item.unit_price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {/* Quantity Stepper */}
                      <div className="flex items-center rounded-lg bg-white/5 border border-white/10 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variant_id, -1)}
                          className="p-1 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 text-xs font-mono font-bold text-white min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variant_id, 1)}
                          className="p-1 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Subtotal */}
                      <span className="text-xs font-bold font-mono text-emerald-400 min-w-[60px] text-right">
                        {formatCurrency(item.unit_price * item.quantity)}
                      </span>

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.variant_id)}
                        className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Customer Information (Optional) */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <User className="h-3 w-3 text-indigo-400" /> Customer Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="admin-input w-full mt-1 py-1.5 px-2.5 text-xs"
                    placeholder="Walk-in Customer"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Phone className="h-3 w-3 text-indigo-400" /> Customer Phone
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="admin-input w-full mt-1 py-1.5 px-2.5 text-xs"
                    placeholder="017........"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method & Quick Tender */}
            <div className="pt-3 border-t border-white/10 space-y-3">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Payment Method
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { id: "cash", label: "Cash", icon: Wallet },
                  { id: "card", label: "Card", icon: CreditCard },
                  { id: "bkash", label: "bKash", icon: Smartphone },
                  { id: "nagad", label: "Nagad", icon: Smartphone },
                  { id: "rocket", label: "Rocket", icon: Smartphone },
                ].map((m) => {
                  const Icon = m.icon;
                  const isSelected = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id as any)}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all ${
                        isSelected
                          ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30 font-bold"
                          : "bg-black/30 border-white/5 text-slate-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4 mb-1" />
                      <span className="text-[10px] font-medium">{m.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Cash Tendered & Quick Buttons */}
              {paymentMethod === "cash" && (
                <div className="space-y-2 bg-black/40 border border-white/5 rounded-xl p-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-medium text-slate-300">Cash Received / Granted Price (৳):</label>
                    <input
                      type="number"
                      value={cashTendered}
                      onChange={(e) => handleCashTenderedChange(e.target.value ? Number(e.target.value) : "")}
                      className="admin-input text-right font-mono font-bold text-emerald-400 text-sm py-1 px-3 w-32"
                      placeholder="0"
                    />
                  </div>

                  {/* Quick Tender Chip Buttons */}
                  <div className="flex items-center gap-1.5 justify-end">
                    <button
                      type="button"
                      onClick={() => handleCashTenderedChange(grandTotal)}
                      className="text-[10px] font-bold px-2 py-1 rounded bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500 hover:text-white transition-colors"
                    >
                      Exact (৳{grandTotal})
                    </button>
                    {[500, 1000, 2000, 5000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => handleCashTenderedChange(amt)}
                        className="text-[10px] font-bold px-2 py-1 rounded bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors font-mono"
                      >
                        ৳{amt}
                      </button>
                    ))}
                  </div>

                  {/* Change Due Display */}
                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                    <span className="text-slate-400">Change Due:</span>
                    <span className="font-mono font-bold text-amber-400 text-sm">
                      {formatCurrency(changeDue)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Summary & Checkout CTA Button */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Base Price Total (Regular)</span>
                <span className="font-mono text-slate-300 line-through">{formatCurrency(baseSubtotal)}</span>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Discounted Selling Price</span>
                <span className="font-mono font-bold text-indigo-300">{formatCurrency(subtotal)}</span>
              </div>

              {/* Discount Inputs (Percentage & Fixed Amount Two-Way Synced) */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                    <Tag className="h-3 w-3 text-indigo-400" /> Discount (%):
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={discountPercentage}
                    onChange={(e) => handleDiscountPercentageChange(e.target.value !== "" ? Number(e.target.value) : "")}
                    className="admin-input text-right font-mono text-xs py-1 px-2 w-full"
                    placeholder="0%"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                    <Tag className="h-3 w-3 text-indigo-400" /> Discount (৳):
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={discountTotal || ""}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      setDiscountTotal(val);
                      if (subtotal > 0) {
                        const pct = Math.round((val / subtotal) * 100 * 10) / 10;
                        setDiscountPercentage(pct);
                      }
                    }}
                    className="admin-input text-right font-mono text-xs py-1 px-2 w-full"
                    placeholder="৳0"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-base font-extrabold text-white pt-2 border-t border-white/10">
                <span>Granted Price (Received)</span>
                <span className="font-mono text-emerald-400">{formatCurrency(grandTotal)}</span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={cart.length === 0 || checkoutMutation.isPending}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {checkoutMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Receipt className="h-5 w-5" />
                    Complete Sale & Print Receipt
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── OPEN REGISTER MODAL ── */}
      {showOpenRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Store className="h-5 w-5 text-indigo-400" />
                Open Cash Register Session
              </h2>
            </div>

            <form onSubmit={handleOpenSession} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300">Select Store Location</label>
                <select
                  value={openLocationId}
                  onChange={(e) => setOpenLocationId(Number(e.target.value))}
                  className="admin-input w-full mt-1.5 text-xs py-2.5"
                  required
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id} className="bg-slate-900 text-white">
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300">Terminal Name</label>
                <input
                  type="text"
                  value={openTerminalName}
                  onChange={(e) => setOpenTerminalName(e.target.value)}
                  className="admin-input w-full mt-1.5 text-xs py-2.5"
                  placeholder="Main Counter Terminal 01"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300">Opening Cash Float Balance (৳)</label>
                <input
                  type="number"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(Number(e.target.value))}
                  className="admin-input w-full mt-1.5 text-xs py-2.5 font-mono font-bold text-emerald-400"
                  placeholder="0"
                  required
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={openSessionMutation.isPending}
                  className="admin-btn-primary w-full py-3 justify-center text-sm font-bold"
                >
                  {openSessionMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Open Register"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── CLOSE REGISTER MODAL ── */}
      {showCloseRegisterModal && currentSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Store className="h-5 w-5 text-red-400" />
                Close Cash Register Session
              </h2>
              <button
                type="button"
                onClick={() => setShowCloseRegisterModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCloseSession} className="space-y-4">
              <div className="space-y-2 bg-black/40 border border-white/5 rounded-xl p-3 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Terminal Name:</span>
                  <span className="text-white font-semibold">{currentSession.terminal_name}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Opening Float:</span>
                  <span className="text-white font-mono">{formatCurrency(currentSession.opening_balance)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Expected Cash Balance:</span>
                  <span className="text-emerald-400 font-mono font-bold">
                    {formatCurrency(currentSession.closing_balance_expected)}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300">Counted Cash Balance (৳):</label>
                <input
                  type="number"
                  value={countedCash}
                  onChange={(e) => setCountedCash(Number(e.target.value))}
                  className="admin-input w-full mt-1.5 text-sm py-2.5 font-mono font-bold text-emerald-400"
                  required
                />
              </div>

              <div className="flex justify-between items-center text-xs p-2 rounded-lg bg-white/5">
                <span className="text-slate-400">Cash Difference (Variance):</span>
                <span
                  className={`font-mono font-bold ${
                    countedCash - currentSession.closing_balance_expected >= 0
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {formatCurrency(countedCash - currentSession.closing_balance_expected)}
                </span>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCloseRegisterModal(false)}
                  className="admin-btn-secondary flex-1 py-2.5 justify-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={closeSessionMutation.isPending}
                  className="admin-btn-primary flex-1 py-2.5 justify-center bg-red-600 hover:bg-red-500"
                >
                  {closeSessionMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Close"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── 80MM THERMAL RECEIPT PRINT MODAL ── */}
      {receiptOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-sm bg-white text-black rounded-2xl p-6 shadow-2xl space-y-4 animate-fade-in font-mono text-xs">
            {/* Printable Content Container */}
            <div id="thermal-receipt" className="space-y-3 p-4">
              <div className="text-center pb-2 border-b border-dashed border-black/30">
                <h2 className="text-base font-black uppercase tracking-wider">STYLISH CASE</h2>
                <p className="text-[10px] text-gray-600">Premium Cases & Phone Accessories</p>
                <p className="text-[10px] text-gray-600">POS Sales Receipt</p>
                <p className="text-[10px] font-bold text-black mt-1">Order #{receiptOrder.order_number || receiptOrder.id}</p>
                <p className="text-[9px] text-gray-500">{new Date().toLocaleString()}</p>
              </div>

              {/* Items List */}
              <div className="space-y-1 py-2 border-b border-dashed border-black/30">
                {receiptOrder.items?.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between text-[11px]">
                    <div>
                      <p className="font-bold">{item.product_name}</p>
                      <p className="text-[9px] text-gray-600">
                        Qty: {item.quantity} x {formatCurrency(item.unit_price)}
                      </p>
                    </div>
                    <span className="font-bold">{formatCurrency(item.subtotal)}</span>
                  </div>
                ))}
              </div>

              {/* Invoice Totals: Base Price Total & Granted Price Received Only */}
              <div className="space-y-1.5 text-[11px] pt-1 border-b border-dashed border-black/30 pb-2">
                <div className="flex justify-between text-gray-700">
                  <span>Base Price Total:</span>
                  <span className="font-bold">{formatCurrency(receiptOrder.subtotal || receiptOrder.grand_total)}</span>
                </div>
                <div className="flex justify-between text-xs font-black text-black pt-1 border-t border-dashed border-black/20">
                  <span>GRANTED PRICE (RECEIVED):</span>
                  <span className="text-sm font-black">{formatCurrency(receiptOrder.grand_total)}</span>
                </div>
                <div className="flex justify-between text-[10px] text-gray-600 pt-1">
                  <span>Payment Method:</span>
                  <span className="uppercase font-bold">{receiptOrder.payments?.[0]?.method || paymentMethod}</span>
                </div>
              </div>

              <div className="text-center pt-2 text-[9px] text-gray-500">
                <p className="font-bold text-black">Thank you for your purchase!</p>
                <p>www.stylishcase.com</p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex gap-2 pt-2 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="flex-1 py-2 rounded-lg bg-gray-200 text-gray-800 font-bold text-xs hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-2 rounded-lg bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-500 flex items-center justify-center gap-1 shadow-md transition-colors"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MOBILE / DEVICE CAMERA SCANNER MODAL ── */}
      {showCameraScanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="w-full max-w-sm bg-slate-900 border border-indigo-500/40 rounded-2xl p-5 shadow-2xl space-y-4 animate-fade-in relative text-center">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Camera className="h-4 w-4 text-indigo-400" />
                Live Barcode Camera Scanner
              </h3>
              <button type="button" onClick={stopCamera} className="text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative w-full aspect-square bg-black rounded-xl overflow-hidden border-2 border-indigo-500/50 flex items-center justify-center">
              <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
              <div className="absolute inset-0 border-2 border-dashed border-indigo-400/70 rounded-xl pointer-events-none animate-pulse" />
              <p className="absolute bottom-2 inset-x-0 text-[10px] text-white/80 bg-black/60 py-1 font-mono">
                Align barcode within frame
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (manualCameraCode.trim()) {
                  const code = manualCameraCode.trim();
                  setManualCameraCode("");
                  stopCamera();
                  handleBarcodeSubmit(undefined, code);
                }
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Or enter barcode / SKU..."
                value={manualCameraCode}
                onChange={(e) => setManualCameraCode(e.target.value)}
                className="flex-1 bg-black/60 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shrink-0 transition-colors"
              >
                Scan Code
              </button>
            </form>

            <button
              type="button"
              onClick={stopCamera}
              className="admin-btn-secondary w-full py-2.5 justify-center text-xs"
            >
              Close Camera
            </button>
          </div>
        </div>
      )}

      {/* ── VARIABLE PRODUCT POPUP SELECTOR MODAL ── */}
      {showVariantSelectorModal && variantSelectorProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-indigo-500/40 rounded-2xl p-5 shadow-2xl space-y-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-black/60 overflow-hidden border border-white/10 shrink-0">
                  <img
                    src={getImageUrl(variantSelectorProduct.images?.[0] || variantSelectorProduct.image_url)}
                    alt={variantSelectorProduct.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white line-clamp-1">{variantSelectorProduct.name}</h3>
                  <p className="text-[11px] text-indigo-300 font-mono">Select specific size / color variant:</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowVariantSelectorModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {variantSelectorList.map((v) => {
                const vLabel = [v.size, v.color].filter(Boolean).join(" / ") || "Standard Variant";
                const price = Number(v.effective_price || v.price || variantSelectorProduct.base_price || 0);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      addToCartFromVariant(v, variantSelectorProduct);
                      setShowVariantSelectorModal(false);
                    }}
                    className="w-full p-3 rounded-xl bg-black/50 border border-white/10 hover:border-indigo-500 hover:bg-indigo-500/10 flex items-center justify-between transition-all group"
                  >
                    <div className="text-left">
                      <p className="text-xs font-bold text-white group-hover:text-indigo-300">{vLabel}</p>
                      <p className="text-[10px] text-slate-400 font-mono">SKU: {v.sku} {v.barcode ? `| EAN: ${v.barcode}` : ""}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold font-mono text-emerald-400">{formatCurrency(price)}</p>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        + Select & Add
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
