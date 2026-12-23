"use client";

import { useState, useRef, Fragment } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  Loader2,
  Save,
  Trash2,
  Plus,
  UploadCloud,
  X,
  Layers,
  Box,
  Image as ImageIcon,
  Barcode as BarcodeIcon,
  DollarSign,
  Tag,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crop,
  Eye,
} from "lucide-react";
import { useCreateProduct, useProductCategories } from "@/lib/hooks/useProducts";
import type { Product } from "@/lib/api/products";
import { useRouter } from "next/navigation";
import { compressImageFile, formatCurrency } from "@/lib/utils";
import ProductImageCropperModal from "@/components/admin/ProductImageCropperModal";
import LiveProductCardPreview from "@/components/admin/LiveProductCardPreview";
import { resolveColorHex } from "@/lib/utils/colorSwatch";

export default function NewProductClientPage() {
  const router = useRouter();
  const createProduct = useCreateProduct();
  const { data: categories } = useProductCategories();

  // Product Type state: "simple" (single item) vs "variant" (matrix)
  const [productType, setProductType] = useState<"simple" | "variant">("variant");

  const [form, setForm] = useState<{
    name: string;
    category_id?: number;
    brand: string;
    sku_prefix: string;
    barcode: string;
    base_price: number;
    discount_price?: number;
    cost_price: number;
    initial_stock: number;
    tax_class: string;
    status: "draft" | "active" | "inactive" | "archived";
    is_pos_active: boolean;
    is_ecom_active: boolean;
    description: string;
    size_guide: string;
    meta_title: string;
    meta_description: string;
  }>({
    name: "",
    category_id: undefined,
    brand: "",
    sku_prefix: "",
    barcode: "",
    base_price: 0,
    discount_price: undefined,
    cost_price: 0,
    initial_stock: 0,
    tax_class: "",
    status: "active",
    is_pos_active: false,
    is_ecom_active: true,
    description: "",
    size_guide: "",
    meta_title: "",
    meta_description: "",
  });

  // Media Studio 1:1 Square Images state
  const [images, setImages] = useState<{ id: string; file: File; preview: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Variant Matrix state
  const [options, setOptions] = useState([
    { name: "Model", values: ["iPhone 16 Pro Max", "iPhone 16 Pro", "iPhone 16", "Samsung S24 Ultra"] as string[] },
    { name: "Color", values: ["Black", "Titanium", "Clear"] as string[] },
  ]);
  const [optionInputs, setOptionInputs] = useState<{ [key: string]: string }>({ Model: "", Color: "" });
  const [colorImageMap, setColorImageMap] = useState<{ [colorName: string]: string | undefined }>({});
  const [colorHexMap, setColorHexMap] = useState<Record<string, string>>({});
  const [variants, setVariants] = useState<any[]>([
    { size: "iPhone 16 Pro Max", color: "Black", sku: "", barcode: "", price: 0, cost_price: 0, stock: 10, image_url: "", is_active: true },
    { size: "iPhone 16 Pro", color: "Black", sku: "", barcode: "", price: 0, cost_price: 0, stock: 10, image_url: "", is_active: true },
    { size: "iPhone 16", color: "Black", sku: "", barcode: "", price: 0, cost_price: 0, stock: 10, image_url: "", is_active: true },
    { size: "Samsung S24 Ultra", color: "Black", sku: "", barcode: "", price: 0, cost_price: 0, stock: 10, image_url: "", is_active: true },
    { size: "iPhone 16 Pro Max", color: "Clear", sku: "", barcode: "", price: 0, cost_price: 0, stock: 10, image_url: "", is_active: true },
    { size: "iPhone 16 Pro", color: "Clear", sku: "", barcode: "", price: 0, cost_price: 0, stock: 10, image_url: "", is_active: true },
  ]);

  const [error, setError] = useState<string | null>(null);

  // Bulk Automation State
  const [bulkPrice, setBulkPrice] = useState<string>("");
  const [bulkCost, setBulkCost] = useState<string>("");
  const [bulkStock, setBulkStock] = useState<string>("");

  const applyBulkPrice = () => {
    const p = parseFloat(bulkPrice);
    const c = parseFloat(bulkCost);
    setVariants((prev) =>
      prev.map((v) => ({
        ...v,
        price: !isNaN(p) && p >= 0 ? p : (form.base_price || v.price),
        cost_price: !isNaN(c) && c >= 0 ? c : (form.cost_price || v.cost_price),
      }))
    );
  };

  const syncBasePriceToAll = () => {
    if (!form.base_price || form.base_price <= 0) return;
    setVariants((prev) =>
      prev.map((v) => ({
        ...v,
        price: form.base_price,
        cost_price: form.cost_price || v.cost_price,
      }))
    );
  };

  const applyBulkStock = () => {
    const s = parseInt(bulkStock);
    if (isNaN(s) || s < 0) return;
    setVariants((prev) => prev.map((v) => ({ ...v, stock: s })));
  };

  const generateAutoSKUs = () => {
    const prefix = form.sku_prefix?.trim()
      ? form.sku_prefix.toUpperCase()
      : form.name?.trim()
      ? form.name.substring(0, 3).toUpperCase()
      : "PRD";
    setVariants((prev) =>
      prev.map((v, i) => {
        const sizePart = v.size ? `-${v.size.toUpperCase()}` : "";
        const colorPart = v.color ? `-${v.color.substring(0, 3).toUpperCase()}` : "";
        const autoSku = `${prefix}${colorPart}${sizePart}-${i + 1}`;
        const autoBarcode = `880${Math.floor(100000000 + Math.random() * 900000000)}`;
        return {
          ...v,
          sku: v.sku?.trim() ? v.sku : autoSku,
          barcode: v.barcode?.trim() ? v.barcode : autoBarcode,
        };
      })
    );
  };

  // --- Image Handling & Cropper State ---
  const [cropTarget, setCropTarget] = useState<{ file: File; replaceId?: string } | null>(null);
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(Array.from(e.target.files));
      e.target.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files) addFiles(Array.from(e.dataTransfer.files));
  };

  const appendImageFile = (f: File) => {
    const newImg = {
      id: Math.random().toString(36).substring(2, 9),
      file: f,
      preview: URL.createObjectURL(f),
    };
    setImages((prev) => [...prev, newImg]);
  };

  const addFiles = (files: File[]) => {
    const valid = files.filter((f) => f.type.startsWith("image/"));
    if (valid.length === 1) {
      setCropTarget({ file: valid[0] });
      return;
    }
    const newImgs = valid.map((f) => ({
      id: Math.random().toString(36).substring(2, 9),
      file: f,
      preview: URL.createObjectURL(f),
    }));
    setImages((prev) => [...prev, ...newImgs]);
  };

  const handleApplyCrop = (finalFile: File) => {
    if (!cropTarget) return;
    if (cropTarget.replaceId) {
      const nextPreview = URL.createObjectURL(finalFile);
      setImages((prev) =>
        prev.map((img) =>
          img.id === cropTarget.replaceId
            ? { ...img, file: finalFile, preview: nextPreview }
            : img
        )
      );
    } else {
      appendImageFile(finalFile);
    }
    setCropTarget(null);
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
    setColorImageMap((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (next[k] === id) delete next[k];
      });
      return next;
    });
  };

  const moveImage = (index: number, direction: "left" | "right") => {
    const newIndex = direction === "left" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= images.length) return;
    const updated = [...images];
    const [moved] = updated.splice(index, 1);
    updated.splice(newIndex, 0, moved);
    setImages(updated);
  };

  // --- Dynamic Variant Generation (Custom Option Names & Values, up to 4 Options) ---
  const buildAttrsKey = (attrs: Record<string, string>) =>
    Object.entries(attrs)
      .map(([k, v]) => `${k.trim().toLowerCase()}=${String(v).trim().toLowerCase()}`)
      .sort()
      .join("|");

  const generateVariantsFromOptions = (opts: typeof options) => {
    const activeOpts = opts.filter((o) => o.name.trim() !== "" && o.values.length > 0);
    if (activeOpts.length === 0) {
      setVariants([]);
      return;
    }

    const combinations = (acc: Array<Record<string, string>>, depth: number): Array<Record<string, string>> => {
      if (depth === activeOpts.length) return acc;
      const opt = activeOpts[depth];
      const key = opt.name.trim();
      const res: Array<Record<string, string>> = [];
      for (const item of acc) {
        for (const val of opt.values) {
          if (res.length >= 120) break;
          res.push({ ...item, [key]: val });
        }
        if (res.length >= 120) break;
      }
      return combinations(res, depth + 1);
    };

    const firstKey = activeOpts[0].name.trim();
    const initial = activeOpts[0].values.map((v) => ({ [firstKey]: v }));
    const rawCombos = combinations(initial, 1);

    const newVars = rawCombos.map((attrs) => {
      const colorEntry = Object.entries(attrs).find(([k]) => /colou?r/i.test(k));
      const nonColorEntries = Object.entries(attrs).filter(([k]) => !/colou?r/i.test(k));
      const colorVal = colorEntry ? colorEntry[1] : "";
      const sizeVal = nonColorEntries.length > 0 ? nonColorEntries.map(([, v]) => v).join(" / ") : "";
      const sig = buildAttrsKey(attrs);

      const existing = variants.find((v) => {
        if (v.attributes && Object.keys(v.attributes).length > 0) {
          return buildAttrsKey(v.attributes) === sig;
        }
        return (v.size || "") === sizeVal && (v.color || "") === colorVal;
      });

      return existing
        ? { ...existing, size: sizeVal, color: colorVal, attributes: attrs }
        : {
            size: sizeVal,
            color: colorVal,
            attributes: attrs,
            sku: "",
            barcode: "",
            price: form.base_price || 0,
            cost_price: form.cost_price || 0,
            stock: 0,
            image_id: "",
            image_url: "",
            is_active: true,
          };
    });

    setVariants(newVars);
  };

  const addCustomOption = () => {
    if (options.length >= 4) return;
    const defaults = ["Shape", "Material", "Style", "Finish"];
    const nextName = defaults.find((d) => !options.some((o) => o.name.toLowerCase() === d.toLowerCase())) || `Option ${options.length + 1}`;
    setOptions([...options, { name: nextName, values: [] }]);
  };

  const renameOption = (optIndex: number, newName: string) => {
    const oldName = options[optIndex].name;
    const updatedOpts = options.map((o, i) => (i === optIndex ? { ...o, name: newName } : o));
    setOptions(updatedOpts);
    if (optionInputs[oldName] !== undefined) {
      const nextInputs = { ...optionInputs, [newName]: optionInputs[oldName] };
      delete nextInputs[oldName];
      setOptionInputs(nextInputs);
    }
    if (newName.trim() !== "") {
      generateVariantsFromOptions(updatedOpts);
    }
  };

  const removeOption = (optIndex: number) => {
    if (options.length <= 1) return;
    const updatedOpts = options.filter((_, i) => i !== optIndex);
    setOptions(updatedOpts);
    generateVariantsFromOptions(updatedOpts);
  };

  const addOptionValue = (optIndex: number) => {
    const optName = options[optIndex].name;
    const val = optionInputs[optName]?.trim();
    if (!val) return;

    if (!options[optIndex].values.includes(val)) {
      const updatedOpts = [...options];
      updatedOpts[optIndex].values.push(val);
      setOptions(updatedOpts);
      generateVariantsFromOptions(updatedOpts);
    }
    setOptionInputs({ ...optionInputs, [optName]: "" });
  };

  const removeOptionValue = (optIndex: number, valToRemove: string) => {
    const updatedOpts = [...options];
    updatedOpts[optIndex].values = updatedOpts[optIndex].values.filter((v) => v !== valToRemove);
    setOptions(updatedOpts);
    generateVariantsFromOptions(updatedOpts);
  };

  const updateVariantRow = (index: number, field: string, val: any) => {
    const updated = [...variants];
    updated[index][field] = val;
    setVariants(updated);
  };

  const formatApiErrorMessage = (err: any): string => {
    if (err?.response?.data?.errors) {
      const errorsObj = err.response.data.errors;
      const messages: string[] = [];
      for (const key of Object.keys(errorsObj)) {
        const fieldErrors = Array.isArray(errorsObj[key]) ? errorsObj[key].join(", ") : errorsObj[key];
        messages.push(`${key}: ${fieldErrors}`);
      }
      if (messages.length > 0) {
        return `Validation Failed:\n• ` + messages.join("\n• ");
      }
    }
    if (err?.response?.data?.message) {
      return err.response.data.message;
    }
    if (err?.message) {
      return err.message;
    }
    return "Failed to create product. Please check your inputs and try again.";
  };

  // --- Form Submission ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Product name is required.");
    // Resolve base price: If variant product, variant matrix is primary source
    let effectiveBasePrice = form.base_price || 0;
    if (productType === "variant" && variants.length > 0) {
      const firstVariantWithPrice = variants.find((v) => Number(v.price) > 0);
      if (firstVariantWithPrice && effectiveBasePrice <= 0) {
        effectiveBasePrice = Number(firstVariantWithPrice.price);
      }
    }

    if (effectiveBasePrice <= 0) {
      return setError(
        productType === "variant"
          ? "Please enter a price in the variant matrix or set a base price."
          : "Please enter a valid base selling price."
      );
    }

    setError(null);
    const formData = new FormData();

    formData.append("name", form.name);
    formData.append("product_type", productType);
    if (form.category_id) formData.append("category_id", String(form.category_id));
    if (form.brand) formData.append("brand", form.brand);
    if (form.sku_prefix) formData.append("sku_prefix", form.sku_prefix);
    formData.append("base_price", String(effectiveBasePrice));
    if (form.discount_price) formData.append("discount_price", String(form.discount_price));
    if (form.cost_price) formData.append("cost_price", String(form.cost_price));
    if (form.tax_class) formData.append("tax_class", form.tax_class);
    formData.append("status", form.status);
    formData.append("is_ecom_active", form.is_ecom_active ? "1" : "0");
    formData.append("is_pos_active", "0");
    if (form.description) formData.append("description", form.description);
    if (form.size_guide) formData.append("size_guide", form.size_guide);
    if (form.meta_title) formData.append("meta_title", form.meta_title);
    if (form.meta_description) formData.append("meta_description", form.meta_description);

    // Variants payload with per-variant photo override OR Color Image Mapping
    if (productType === "variant" && variants.length > 0) {
      const processedVariants = variants.map((v) => {
        const directImgId = v.image_id || undefined;
        const mappedImgId = directImgId || (v.color ? colorImageMap[v.color] : undefined);
        const resolvedIdx = mappedImgId ? images.findIndex((im) => im.id === mappedImgId) : -1;
        const mappedIndex = resolvedIdx >= 0 ? resolvedIdx : undefined;
        const customHex = v.color ? colorHexMap[v.color] : undefined;
        const baseAttrs = v.attributes && typeof v.attributes === "object" ? { ...v.attributes } : {};
        if (customHex) {
          baseAttrs._color_hex = customHex;
        }
        return {
          ...v,
          attributes: Object.keys(baseAttrs).length > 0 ? baseAttrs : null,
          barcode: (v.barcode && typeof v.barcode === "string" && v.barcode.trim() !== "") ? v.barcode.trim() : null,
          price: (!v.price || Number(v.price) <= 0) ? effectiveBasePrice : Number(v.price),
          discount_price: (v.discount_price && Number(v.discount_price) > 0) ? Number(v.discount_price) : (form.discount_price || null),
          cost_price: (!v.cost_price || Number(v.cost_price) <= 0) ? (form.cost_price || 0) : Number(v.cost_price),
          image_index: mappedIndex,
          image_url: undefined, // Clear out any blob: URLs
        };
      });
      formData.append("variants", JSON.stringify(processedVariants));
    } else {
      // Single product payload
      formData.append(
        "variants",
        JSON.stringify([
          {
            sku: form.sku_prefix ? `${form.sku_prefix}-MAIN` : "",
            barcode: (form.barcode && form.barcode.trim() !== "") ? form.barcode.trim() : null,
            price: form.base_price,
            discount_price: form.discount_price || null,
            cost_price: form.cost_price,
            stock: form.initial_stock,
            is_active: true,
          },
        ])
      );
    }

    // Images upload with automatic canvas compression
    for (const imgObj of images) {
      const compressed = await compressImageFile(imgObj.file);
      formData.append("images[]", compressed);
    }

    try {
      await createProduct.mutateAsync(formData);
      router.push("/adminportal/superadmin/products");
    } catch (err: any) {
      setError(formatApiErrorMessage(err));
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/adminportal/superadmin/products"
            className="rounded-xl p-2 text-muted-foreground hover:bg-accent border border-border transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Create New Product</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Enterprise Product Catalog & Industry-Standard Variant Management
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/adminportal/superadmin/products")}
            className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-bold text-foreground transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="new-product-form"
            disabled={createProduct.isPending}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-extrabold transition-all flex items-center gap-2 shadow-lg shadow-cyan-600/20 disabled:opacity-50"
          >
            {createProduct.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Product
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm font-medium whitespace-pre-line font-mono">
          {error}
        </div>
      )}

      <form id="new-product-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* STEP 1: Product Type Selector */}
          <div className="admin-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <Box className="h-4 w-4 text-cyan-400" /> 1. Product Type
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setProductType("simple")}
                className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  productType === "simple"
                    ? "bg-cyan-500/10 border-cyan-500 text-cyan-300 shadow-md shadow-cyan-500/10"
                    : "bg-white/[0.02] border-white/[0.08] hover:bg-white/[0.05] text-muted-foreground"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Box className="h-5 w-5 text-cyan-400" />
                  {productType === "simple" && <CheckCircle2 className="h-4 w-4 text-cyan-400" />}
                </div>
                <div className="mt-3">
                  <p className="font-extrabold text-sm text-foreground">Simple Product</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Single item with standard price, SKU, and inventory (e.g. Handbag, Accessory).
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setProductType("variant")}
                className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  productType === "variant"
                    ? "bg-cyan-500/10 border-cyan-500 text-cyan-300 shadow-md shadow-cyan-500/10"
                    : "bg-white/[0.02] border-white/[0.08] hover:bg-white/[0.05] text-muted-foreground"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Layers className="h-5 w-5 text-cyan-400" />
                  {productType === "variant" && <CheckCircle2 className="h-4 w-4 text-cyan-400" />}
                </div>
                <div className="mt-3">
                  <p className="font-extrabold text-sm text-foreground">Variant Product</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Multi-attribute item (Sizes, Colors) with per-variant SKUs, stock & photo mapping.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* STEP 2: Basic Information */}
          <div className="admin-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">2. General Information</h2>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Product Title *</label>
              <input
                type="text"
                placeholder="e.g. Piblue Leather Camshield Phone Case"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Description</label>
              <textarea
                rows={4}
                placeholder="Detailed mobile accessory description, material, drop protection rating, MagSafe compatibility, and supported phone models..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* STEP 3: Media Studio 1:1 Square Gallery */}
          <div className="admin-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-cyan-400" /> 3. Product Images
                </h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Drag and drop 1:1 square photos. The first image will be set as the main cover photo.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowMobilePreview((v) => !v)}
                  className="lg:hidden px-3 py-1 rounded-full bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold flex items-center gap-1 transition-colors"
                >
                  <Eye className="h-3 w-3" />
                  {showMobilePreview ? "Hide Preview" : "Live Preview"}
                </button>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">
                  {images.length} File(s)
                </span>
              </div>
            </div>

            {showMobilePreview && (
              <div className="lg:hidden">
                {(() => {
                  const catMatch = categories?.find((c: any) => Number(c.id) === Number(form.category_id));
                  const firstVar = variants[0];
                  const pBase = productType === "variant" && Number(firstVar?.price) > 0 ? Number(firstVar.price) : Number(form.base_price) || 0;
                  const pDisc = productType === "variant" && Number(firstVar?.discount_price) > 0 ? Number(firstVar.discount_price) : Number(form.discount_price) || 0;
                  const pColors = Array.from(new Set((options[1]?.values?.length ? options[1].values : variants.map((v) => v.color)).filter(Boolean))) as string[];
                  return (
                    <LiveProductCardPreview
                      name={form.name}
                      categoryName={catMatch?.name}
                      imageUrl={images[0]?.preview || null}
                      basePrice={pBase}
                      discountPrice={pDisc}
                      colors={pColors}
                      colorHexMap={colorHexMap}
                    />
                  );
                })()}
              </div>
            )}

            {/* Drop Zone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="border-2 border-dashed border-white/[0.15] hover:border-cyan-500/50 rounded-2xl p-6 text-center cursor-pointer transition-all bg-white/[0.01] hover:bg-white/[0.03]"
            >
              <UploadCloud className="h-8 w-8 text-cyan-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-foreground">Click or Drag & Drop Product Images</p>
              <p className="text-[11px] text-muted-foreground mt-1">1:1 Aspect Ratio Recommended (PNG, JPG, WEBP)</p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>

            {/* 1:1 Square Grid Cards with Always-Visible Controls */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                {images.map((img, index) => (
                  <div
                    key={img.id}
                    className="group flex flex-col rounded-xl overflow-hidden border border-white/[0.1] bg-[#F7F6F2]"
                  >
                    <div className="relative aspect-square w-full overflow-hidden">
                      <img src={img.preview} alt="Upload Preview" className="w-full h-full object-contain p-1.5" />
                      <span className="absolute top-1.5 left-1.5 bg-cyan-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow">
                        {index === 0 ? "Cover" : `#${index + 1}`}
                      </span>
                    </div>

                    <div className="flex items-center justify-center gap-1 p-1.5 bg-slate-950/90 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => setCropTarget({ file: img.file, replaceId: img.id })}
                        className="p-1.5 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
                        title="Crop / Zoom Image"
                      >
                        <Crop className="h-3 w-3" />
                      </button>

                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => moveImage(index, "left")}
                          className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-white border border-white/10 transition-colors"
                          title="Move Left"
                        >
                          <ArrowLeft className="h-3 w-3" />
                        </button>
                      )}

                      {index < images.length - 1 && (
                        <button
                          type="button"
                          onClick={() => moveImage(index, "right")}
                          className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-white border border-white/10 transition-colors"
                          title="Move Right"
                        >
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => removeImage(img.id)}
                        className="p-1.5 rounded-md bg-rose-600 hover:bg-rose-500 text-white transition-colors"
                        title="Delete Image"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* STEP 4: Variant Matrix (if Variant Product) */}
          {productType === "variant" && (
            <div className="admin-card p-5 space-y-5">
              <div>
                <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                  <Layers className="h-4 w-4 text-cyan-400" /> 4. Product Variants
                </h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Define size and color options. Map specific photos to colors and set per-variant prices/stocks.
                </p>
              </div>

              {/* Dynamic Custom Option Generators (Renameable + Add up to 4 Options) */}
              <div className="space-y-4 bg-accent/10 p-4 rounded-xl border border-border/50">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/40">
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    অপশনের নাম এডিট করুন বা নতুন অপশন (যেমন: Shape, Material) যোগ করুন
                  </span>
                  {options.length < 4 && (
                    <button
                      type="button"
                      onClick={addCustomOption}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/35 text-cyan-300 text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      <Plus className="h-3 w-3" /> Add Variant Option
                    </button>
                  )}
                </div>

                {options.map((opt, optIdx) => (
                  <div key={optIdx} className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 max-w-xs">
                        <input
                          type="text"
                          value={opt.name}
                          onChange={(e) => renameOption(optIdx, e.target.value)}
                          placeholder="Option Name (e.g. Shape)"
                          className="bg-black/40 border border-white/[0.12] rounded-lg px-2.5 py-1 text-xs font-bold text-foreground focus:outline-none focus:border-cyan-500 w-full"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground font-mono">{opt.values.length} Values</span>
                        {options.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeOption(optIdx)}
                            title="Remove this variant option"
                            className="p-1 rounded-md text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {opt.values.map((val) => {
                        const isColorOpt = /colou?r|কালার/i.test(opt.name);
                        const hexVal = isColorOpt ? resolveColorHex(val, colorHexMap[val]) : "";
                        return (
                          <span
                            key={val}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold"
                          >
                            {isColorOpt && (
                              <label
                                title={`Pick exact swatch color for ${val} (${hexVal})`}
                                className="relative w-4 h-4 rounded-full border border-white/40 shadow-sm cursor-pointer shrink-0 overflow-hidden"
                                style={{ backgroundColor: hexVal }}
                              >
                                <input
                                  type="color"
                                  value={hexVal}
                                  onChange={(e) =>
                                    setColorHexMap((prev) => ({ ...prev, [val]: e.target.value }))
                                  }
                                  aria-label={`Color picker for ${val}`}
                                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                />
                              </label>
                            )}
                            <span>{val}</span>
                            <button
                              type="button"
                              onClick={() => removeOptionValue(optIdx, val)}
                              className="hover:text-rose-400 transition-colors"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        );
                      })}

                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          placeholder={`Add ${opt.name || "value"}...`}
                          value={optionInputs[opt.name] || ""}
                          onChange={(e) => setOptionInputs({ ...optionInputs, [opt.name]: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addOptionValue(optIdx);
                            }
                          }}
                          className="bg-black/50 border border-white/[0.1] rounded-lg px-3 py-1 text-xs text-foreground focus:outline-none focus:border-cyan-500 w-36"
                        />
                        <button
                          type="button"
                          onClick={() => addOptionValue(optIdx)}
                          className="p-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Conditional Color-to-Image Mapper (Appears ONLY if Color variants exist) */}
              {(() => {
                const colorOpt = options.find((o) => o.name.toLowerCase() === "color");
                const colorValues = colorOpt ? colorOpt.values : [];
                if (colorValues.length === 0) return null;

                return (
                  <div className="admin-callout space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-extrabold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                        <ImageIcon className="h-4 w-4 text-cyan-400" /> Color Photo Mapping
                      </h3>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        All sizes of a color automatically inherit its assigned photo
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {colorValues.map((colorName) => {
                        const selectedImgId = colorImageMap[colorName];
                        const selectedIdx = selectedImgId ? images.findIndex((im) => im.id === selectedImgId) : -1;
                        const activePreview = selectedIdx >= 0 ? images[selectedIdx]?.preview : images[0]?.preview;
                        return (
                          <div key={colorName} className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                {activePreview ? (
                                  <img
                                    src={activePreview}
                                    alt={colorName}
                                    className="h-9 w-9 rounded-lg object-cover border border-cyan-400/50 shrink-0"
                                  />
                                ) : (
                                  <div className="h-9 w-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                    <ImageIcon className="h-4 w-4 text-muted-foreground" />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <span className="text-xs font-bold text-foreground block truncate">{colorName}</span>
                                  <span className="text-[10px] text-cyan-300 font-mono">
                                    {selectedIdx >= 0 ? `Assigned: Photo #${selectedIdx + 1}` : "Using Main Cover"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {images.length > 0 ? (
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setColorImageMap((prev) => ({ ...prev, [colorName]: undefined }))
                                  }
                                  className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                                    selectedIdx < 0
                                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                                      : "border-white/15 bg-black/40 text-muted-foreground hover:text-white"
                                  }`}
                                >
                                  Cover
                                </button>
                                {images.map((img, i) => {
                                  const isPicked = selectedImgId === img.id;
                                  return (
                                    <button
                                      key={img.id}
                                      type="button"
                                      onClick={() =>
                                        setColorImageMap((prev) => ({ ...prev, [colorName]: img.id }))
                                      }
                                      title={`Assign Photo #${i + 1} to ${colorName}`}
                                      className={`relative h-10 w-10 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                                        isPicked
                                          ? "border-cyan-400 ring-2 ring-cyan-400/40 scale-105"
                                          : "border-white/15 opacity-70 hover:opacity-100"
                                      }`}
                                    >
                                      <img src={img.preview} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                                      <span className="absolute bottom-0 right-0 bg-black/75 text-[9px] text-white px-1 font-mono">
                                        #{i + 1}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <p className="text-[10px] text-muted-foreground">Upload product photos above to assign per color.</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Variant Matrix Table & 1-Click Bulk Toolbar */}
              {variants.length > 0 && (
                <div className="space-y-3">
                  {/* ⚡ 1-Click Variant Bulk Automation Bar */}
                  <div className="admin-callout flex flex-wrap items-center justify-between gap-3 shadow-md">
                    <div className="flex items-center gap-2 text-cyan-300 font-extrabold text-xs">
                      <span>⚡ 1-Click Bulk Actions:</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
                      {/* Bulk Price & Cost */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <input
                          type="number"
                          placeholder="Price (৳)"
                          value={bulkPrice}
                          onChange={(e) => setBulkPrice(e.target.value)}
                          className="w-20 bg-black/60 border border-white/20 rounded-lg px-2.5 py-1 text-xs text-foreground outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                        />
                        <input
                          type="number"
                          placeholder="Cost (৳)"
                          value={bulkCost}
                          onChange={(e) => setBulkCost(e.target.value)}
                          className="w-20 bg-black/60 border border-white/20 rounded-lg px-2.5 py-1 text-xs text-foreground outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                        />
                        <button
                          type="button"
                          onClick={applyBulkPrice}
                          className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold transition-all shadow-sm"
                        >
                          Apply Price All
                        </button>
                        <button
                          type="button"
                          onClick={syncBasePriceToAll}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-all shadow-sm"
                          title="Copy Base Price & Cost to all variant rows"
                        >
                          Sync Base Price ({form.base_price ? `৳${form.base_price}` : "0"})
                        </button>
                      </div>

                      {/* Bulk Stock */}
                      <div className="flex items-center gap-1.5 sm:border-l sm:border-white/10 sm:pl-3">
                        <input
                          type="number"
                          placeholder="Stock Qty"
                          value={bulkStock}
                          onChange={(e) => setBulkStock(e.target.value)}
                          className="w-20 bg-black/60 border border-white/20 rounded-lg px-2.5 py-1 text-xs text-foreground outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                        />
                        <button
                          type="button"
                          onClick={applyBulkStock}
                          className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold transition-all shadow-sm"
                        >
                          Apply Stock All
                        </button>
                      </div>

                      {/* Auto SKUs */}
                      <button
                        type="button"
                        onClick={generateAutoSKUs}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold transition-all shadow-sm sm:border-l sm:border-white/10 sm:pl-3"
                      >
                        Auto-Generate All SKUs
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-white/[0.08]">
                  <table className="w-full min-w-[680px] text-left text-xs">
                    <thead>
                      <tr className="bg-accent/40 text-muted-foreground uppercase tracking-wider font-semibold border-b border-white/[0.08]">
                        <th className="p-3">Variant Options</th>
                        <th className="p-3">Photo</th>
                        <th className="p-3">SKU Code</th>
                        <th className="p-3">Barcode / EAN</th>
                        <th className="p-3">Base Price (BDT)</th>
                        <th className="p-3">Discount (BDT)</th>
                        <th className="p-3">Cost (BDT)</th>
                        <th className="p-3">Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {variants.map((v, idx) => (
                        <tr key={idx} className="hover:bg-white/[0.02]">
                          {/* Details */}
                          <td className="p-3 font-bold text-foreground">
                            {v.attributes && Object.keys(v.attributes).length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {Object.entries(v.attributes).map(([k, val]) => (
                                  <span key={k} className="px-2 py-0.5 rounded bg-white/10 text-[11px]">
                                    <span className="text-muted-foreground font-normal">{k}:</span>{" "}
                                    <span className={/colou?r/i.test(k) ? "text-cyan-300" : "text-foreground"}>{String(val)}</span>
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <>
                                {v.size && <span className="px-2 py-0.5 rounded bg-white/10 mr-1">{v.size}</span>}
                                {v.color && <span className="text-cyan-300">{v.color}</span>}
                              </>
                            )}
                          </td>

                          {/* Per-Variant Image Override */}
                          <td className="p-3">
                            <select
                              value={v.image_id || ""}
                              onChange={(e) => updateVariantRow(idx, "image_id", e.target.value)}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2 py-1 text-[11px] text-foreground outline-none focus:border-cyan-500 max-w-[100px]"
                            >
                              <option value="">Auto</option>
                              {images.map((im, iIdx) => (
                                <option key={im.id} value={im.id}>
                                  Photo #{iIdx + 1}
                                </option>
                              ))}
                            </select>
                          </td>

                          {/* SKU */}
                          <td className="p-3">
                            <input
                              type="text"
                              placeholder="Auto SKU"
                              value={v.sku}
                              onChange={(e) => updateVariantRow(idx, "sku", e.target.value)}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs text-foreground font-mono w-28"
                            />
                          </td>

                          {/* Barcode */}
                          <td className="p-3">
                            <input
                              type="text"
                              placeholder="EAN/Barcode"
                              value={v.barcode || ""}
                              onChange={(e) => updateVariantRow(idx, "barcode", e.target.value)}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs text-foreground font-mono w-28"
                            />
                          </td>

                          {/* Price */}
                          <td className="p-3">
                            <input
                              type="number"
                              placeholder={form.base_price ? String(form.base_price) : "0"}
                              value={v.price || ""}
                              onChange={(e) => updateVariantRow(idx, "price", parseFloat(e.target.value) || 0)}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs text-emerald-400 font-bold w-20"
                            />
                          </td>

                          {/* Discount Price */}
                          <td className="p-3">
                            <input
                              type="number"
                              placeholder={form.discount_price ? String(form.discount_price) : "Optional"}
                              value={v.discount_price || ""}
                              onChange={(e) => updateVariantRow(idx, "discount_price", e.target.value ? parseFloat(e.target.value) : "")}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs text-amber-400 font-bold w-20"
                            />
                          </td>

                          {/* Cost */}
                          <td className="p-3">
                            <input
                              type="number"
                              placeholder={form.cost_price ? String(form.cost_price) : "0"}
                              value={v.cost_price || ""}
                              onChange={(e) => updateVariantRow(idx, "cost_price", parseFloat(e.target.value) || 0)}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs text-muted-foreground w-20"
                            />
                          </td>

                          {/* Stock */}
                          <td className="p-3">
                            <input
                              type="number"
                              value={v.stock || 0}
                              onChange={(e) => updateVariantRow(idx, "stock", parseInt(e.target.value) || 0)}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs text-amber-400 font-bold w-16"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            </div>
          )}
        </div>

        {/* Right Sidebar Column (1 Col) */}
        <div className="space-y-6 lg:sticky lg:top-6">
          {/* Instant Live Storefront Product Card Preview */}
          {(() => {
            const catMatch = categories?.find((c: any) => Number(c.id) === Number(form.category_id));
            const firstVar = variants[0];
            const previewBase =
              productType === "variant" && Number(firstVar?.price) > 0
                ? Number(firstVar.price)
                : Number(form.base_price) || 0;
            const previewDiscount =
              productType === "variant" && Number(firstVar?.discount_price) > 0
                ? Number(firstVar.discount_price)
                : Number(form.discount_price) || 0;
            const previewModels = Array.from(
              new Set(
                (options[0]?.values?.length ? options[0].values : variants.map((v) => v.size)).filter(Boolean)
              )
            ) as string[];
            const previewColors = Array.from(
              new Set(
                (options[1]?.values?.length ? options[1].values : variants.map((v) => v.color)).filter(Boolean)
              )
            ) as string[];
            const previewColorImgs: Record<string, string> = {};
            Object.entries(colorImageMap).forEach(([colorName, imgId]) => {
              const found = images.find((im) => im.id === imgId);
              if (found?.preview) previewColorImgs[colorName] = found.preview;
            });

            return (
              <LiveProductCardPreview
                name={form.name}
                categoryName={catMatch?.name}
                imageUrl={images[0]?.preview || null}
                secondaryImageUrl={images[1]?.preview || null}
                basePrice={previewBase}
                discountPrice={previewDiscount}
                models={previewModels}
                colors={previewColors}
                colorImageUrls={previewColorImgs}
                colorHexMap={colorHexMap}
              />
            );
          })()}

          {/* Pricing & Stock (Simple Product Mode vs Variable Summary) */}
          {productType === "simple" ? (
            <div className="admin-card p-5 space-y-4">
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-emerald-400" /> Single Product Pricing & Inventory
              </h2>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Selling Price (BDT) *
                </label>
                <input
                  type="number"
                  placeholder="1200"
                  value={form.base_price || ""}
                  onChange={(e) => setForm({ ...form, base_price: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-emerald-400 font-bold focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Discount Sale Price (BDT)</label>
                <input
                  type="number"
                  placeholder="Optional promotional price"
                  value={form.discount_price || ""}
                  onChange={(e) => setForm({ ...form, discount_price: parseFloat(e.target.value) || undefined })}
                  className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Cost Price (BDT)</label>
                <input
                  type="number"
                  placeholder="Manufacturing / Purchase cost"
                  value={form.cost_price || ""}
                  onChange={(e) => setForm({ ...form, cost_price: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-muted-foreground focus:outline-none focus:border-cyan-500"
                />
                <p className="text-[10px] text-muted-foreground mt-1">Used for margin analysis and P&L reports.</p>
              </div>

              {/* Simple Product Stock & Barcode */}
              <div className="pt-3 border-t border-white/[0.08] space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-amber-400 mb-1">Initial Stock Quantity</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={form.initial_stock || 0}
                    onChange={(e) => setForm({ ...form, initial_stock: parseInt(e.target.value) || 0 })}
                    className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-amber-400 font-bold focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1 flex items-center gap-1">
                    <BarcodeIcon className="h-3.5 w-3.5 text-cyan-400" /> Barcode / EAN
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 890123456789"
                    value={form.barcode}
                    onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-foreground font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="admin-card p-5 space-y-4 border border-cyan-500/20 bg-cyan-500/5">
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-cyan-400" /> Variable Product Pricing
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                ⚡ <strong className="text-cyan-300">Variable Pricing Active</strong> — Pricing, stock quantity, manufacturing costs, and barcodes are configured individually for each variant in <strong>Section 4 (Product Variants)</strong>.
              </p>
              <div className="pt-2 border-t border-white/[0.08]">
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Default Fallback Base Price (BDT)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 1200 (Used to pre-fill new variant rows)"
                  value={form.base_price || ""}
                  onChange={(e) => setForm({ ...form, base_price: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-emerald-400 font-bold focus:outline-none focus:border-cyan-500"
                />
                <p className="text-[10px] text-muted-foreground mt-1">
                  Updating this default allows 1-Click syncing across all variant rows using "Sync Base Price" in Section 4.
                </p>
              </div>
            </div>
          )}

          {/* Organization & Status */}
          <div className="admin-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <Tag className="h-4 w-4 text-cyan-400" /> Product Organization
            </h2>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Storefront Visibility</label>
              <select
                value={
                  form.status === "inactive" || form.status === "draft" || form.status === "archived" || !form.is_ecom_active
                    ? "inactive"
                    : "active"
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "active") {
                    setForm({ ...form, status: "active", is_pos_active: false, is_ecom_active: true });
                  } else {
                    setForm({ ...form, status: "inactive", is_pos_active: false, is_ecom_active: false });
                  }
                }}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-cyan-500 font-bold"
              >
                <option value="active">● Active on Storefront</option>
                <option value="inactive">○ Hidden / Inactive</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Category</label>
              <select
                value={form.category_id || ""}
                onChange={(e) => setForm({ ...form, category_id: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-cyan-500"
              >
                <option value="">Uncategorized</option>
                {categories?.filter((c) => !c.parent_id).map((parent) => {
                  const subcats = categories.filter((ch) => ch.parent_id === parent.id || parent.children?.some((x) => x.id === ch.id));
                  return (
                    <Fragment key={parent.id}>
                      <option value={parent.id}>🏷️ {parent.name} (Main Category)</option>
                      {subcats.map((child) => (
                        <option key={child.id} value={child.id}>
                          &nbsp;&nbsp;&nbsp;&nbsp;└── 📂 {child.name}
                        </option>
                      ))}
                    </Fragment>
                  );
                })}
                {categories?.filter((c) => c.parent_id && !categories.some((p) => p.id === c.parent_id)).map((child) => (
                  <option key={child.id} value={child.id}>
                    📂 {child.name} (Subcategory)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Brand Name</label>
              <input
                type="text"
                placeholder="e.g. Stylish Case Premium"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">SKU Prefix</label>
              <input
                type="text"
                placeholder="e.g. CASE-IP16"
                value={form.sku_prefix}
                onChange={(e) => setForm({ ...form, sku_prefix: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-foreground font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Sticky Mobile Bottom Save Bar */}
        <div className="md:hidden fixed bottom-[calc(3.5rem+env(safe-area-inset-bottom))] inset-x-0 z-30 bg-card/95 backdrop-blur-xl border-t border-border px-3 py-2.5 shadow-[0_-4px_18px_rgba(0,0,0,0.12)]">
          <button
            type="submit"
            disabled={createProduct.isPending}
            className="w-full h-11 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer"
          >
            {createProduct.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {createProduct.isPending ? "Creating Product..." : "Publish Product"}
          </button>
        </div>
      </form>

      <ProductImageCropperModal
        file={cropTarget?.file || null}
        previewName={form.name || "Product Title"}
        previewPrice={formatCurrency(Number(form.discount_price) > 0 ? Number(form.discount_price) : Number(form.base_price) || 0)}
        onCancel={() => setCropTarget(null)}
        onApply={handleApplyCrop}
        onUseOriginal={handleApplyCrop}
      />
    </div>
  );
}
