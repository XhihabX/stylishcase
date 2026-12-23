"use client";

import { useState, useEffect, useRef, Fragment } from "react";
import { useProduct, useUpdateProduct, useUploadProductImage, useDeleteProductImage, useProductCategories } from "@/lib/hooks/useProducts";
import { formatCurrency, compressImageFile, getImageUrl } from "@/lib/utils";
import Link from "next/link";
import {
  ChevronLeft,
  Save,
  Plus,
  Loader2,
  X,
  Image as ImageIcon,
  Trash2,
  UploadCloud,
  Box,
  Layers,
  Barcode as BarcodeIcon,
  DollarSign,
  Tag,
  CheckCircle2,
  Star,
  ArrowLeft,
  ArrowRight,
  Crop,
  Eye,
} from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { adminClient } from "@/lib/api/adminClient";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import ProductImageCropperModal from "@/components/admin/ProductImageCropperModal";
import LiveProductCardPreview from "@/components/admin/LiveProductCardPreview";
import { resolveColorHex, getVariantColorHex } from "@/lib/utils/colorSwatch";

export default function ProductDetailPage() {
  const { toast, confirm: confirmAction } = useAdminFeedback();
  const params = useParams();
  const searchParams = useSearchParams();
  const [resolvedId, setResolvedId] = useState<number>(() => {
    const queryId = searchParams?.get("id");
    if (queryId && !Number.isNaN(Number(queryId))) return Number(queryId);
    if (typeof window !== "undefined") {
      const match = window.location.pathname.match(/\/products\/(\d+)/);
      if (match && match[1]) return Number(match[1]);
    }
    const paramId = params?.id ? Number(params.id) : NaN;
    return !Number.isNaN(paramId) ? paramId : 1;
  });

  useEffect(() => {
    let nextId: number | null = null;
    const queryId = searchParams?.get("id");
    if (queryId && !Number.isNaN(Number(queryId))) {
      nextId = Number(queryId);
    } else if (typeof window !== "undefined") {
      const match = window.location.pathname.match(/\/products\/(\d+)/);
      if (match && match[1]) {
        nextId = Number(match[1]);
      }
    }
    if (nextId === null && params?.id && !Number.isNaN(Number(params.id))) {
      nextId = Number(params.id);
    }
    if (nextId !== null && nextId !== resolvedId) {
      setResolvedId(nextId);
      setIsInitialized(false);
    }
  }, [params?.id, searchParams, resolvedId]);

  const productId = resolvedId;
  const router = useRouter();
  const queryClient = useQueryClient();
  const [imageActionId, setImageActionId] = useState<number | null>(null);

  const { data: product, isLoading } = useProduct(productId);
  const updateProduct = useUpdateProduct(productId);
  const { data: categories } = useProductCategories();

  const uploadImage = useUploadProductImage();
  const deleteImage = useDeleteProductImage();

  const [productType, setProductType] = useState<"simple" | "variant">("variant");
  const [form, setForm] = useState<any>({});

  const [options, setOptions] = useState([
    { name: "Size", values: [] as string[] },
    { name: "Color", values: [] as string[] },
  ]);
  const [optionInputs, setOptionInputs] = useState<{ [key: string]: string }>({ Size: "", Color: "" });
  const [colorImageMap, setColorImageMap] = useState<{ [colorName: string]: string }>({});
  const [colorHexMap, setColorHexMap] = useState<Record<string, string>>({});
  const [variants, setVariants] = useState<any[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        price: !isNaN(p) && p >= 0 ? p : (Number(form.base_price) || v.price),
        cost_price: !isNaN(c) && c >= 0 ? c : (Number(form.cost_price) || v.cost_price),
      }))
    );
  };

  const syncBasePriceToAll = () => {
    if (!form.base_price || Number(form.base_price) <= 0) return;
    setVariants((prev) =>
      prev.map((v) => ({
        ...v,
        price: Number(form.base_price),
        cost_price: Number(form.cost_price) || v.cost_price,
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

  // Populate state on product load (strictly match product.id === productId to prevent cross-product overwrite)
  useEffect(() => {
    if (product && Number(product.id) === Number(productId) && !isInitialized) {
      setProductType(product.product_type || (product.variants && product.variants.length > 1 ? "variant" : "simple"));
      setForm({
        name: product.name || "",
        category_id: product.category_id || undefined,
        base_price: product.base_price || 0,
        discount_price: product.discount_price || "",
        cost_price: product.cost_price || "",
        sku_prefix: product.sku_prefix || "",
        tax_class: product.tax_class || "",
        status: product.status || "active",
        is_pos_active: product.is_pos_active ?? true,
        is_ecom_active: product.is_ecom_active ?? true,
        description: product.description || "",
        size_guide: product.size_guide || "",
        meta_title: product.meta_title || "",
        meta_description: product.meta_description || "",
        brand: product.brand || "",
        initial_stock: product.variants?.[0]?.stocks ? product.variants[0].stocks.reduce((acc: number, s: any) => acc + s.quantity, 0) : 0,
        barcode: product.variants?.[0]?.barcode || "",
      });

      if (product.variants && product.variants.length > 0) {
        const hasCustomAttrs = product.variants.some(
          (v) =>
            v.attributes &&
            typeof v.attributes === "object" &&
            Object.keys(v.attributes).some((k) => !String(k).trim().startsWith("_"))
        );

        if (hasCustomAttrs) {
          const optMap = new Map<string, Set<string>>();
          product.variants.forEach((v) => {
            if (v.attributes && typeof v.attributes === "object") {
              Object.entries(v.attributes).forEach(([k, val]) => {
                if (k && !String(k).trim().startsWith("_") && val) {
                  if (!optMap.has(k)) optMap.set(k, new Set());
                  optMap.get(k)!.add(String(val));
                }
              });
            }
          });
          setOptions(Array.from(optMap.entries()).map(([name, set]) => ({ name, values: Array.from(set) })));
        } else {
          const sizes = Array.from(new Set(product.variants.map((v) => v.size).filter(Boolean))) as string[];
          const colors = Array.from(new Set(product.variants.map((v) => v.color).filter(Boolean))) as string[];
          setOptions([
            { name: "Model", values: sizes },
            { name: "Color", values: colors },
          ]);
        }

        const initialMap: { [colorName: string]: string } = {};
        const initialHexMap: Record<string, string> = {};
        product.variants.forEach((v) => {
          if (v.color && v.image_url && !initialMap[v.color]) {
            initialMap[v.color] = v.image_url;
          }
          const savedHex = getVariantColorHex(v);
          if (v.color && savedHex && !initialHexMap[v.color]) {
            initialHexMap[v.color] = savedHex;
          }
        });
        setColorImageMap(initialMap);
        setColorHexMap(initialHexMap);

        setVariants(
          product.variants.map((v) => ({
            id: v.id,
            size: v.size || "",
            color: v.color || "",
            attributes: v.attributes || null,
            sku: v.sku || "",
            barcode: v.barcode || "",
            image_url: v.image_url || "",
            price: v.price || product.base_price,
            discount_price: v.discount_price || "",
            cost_price: v.cost_price || product.cost_price || 0,
            stock: v.stocks ? v.stocks.reduce((acc, s) => acc + s.quantity, 0) : 0,
            is_active: v.is_active ?? true,
          }))
        );
      }

      setIsInitialized(true);
    }
  }, [product, isInitialized]);

  // --- Image Upload & Cropper Handler ---
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [replacingImageMeta, setReplacingImageMeta] = useState<{ id: number; isPrimary: boolean } | null>(null);
  const [fetchingCropImageId, setFetchingCropImageId] = useState<number | null>(null);
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setReplacingImageMeta(null);
      setPendingCropFile(e.target.files[0]);
      e.target.value = "";
    }
  };

  const handleEditExistingImage = async (img: { id: number; url: string; is_primary?: boolean }) => {
    setFetchingCropImageId(img.id);
    try {
      const fullUrl = getImageUrl(img.url);
      const res = await fetch(fullUrl);
      if (!res.ok) throw new Error("Failed to fetch image");
      const blob = await res.blob();
      const ext = blob.type.includes("png") ? "png" : blob.type.includes("webp") ? "webp" : "jpg";
      const file = new File([blob], `product-image-${img.id}.${ext}`, { type: blob.type || "image/jpeg" });
      setReplacingImageMeta({ id: img.id, isPrimary: Boolean(img.is_primary) });
      setPendingCropFile(file);
    } catch {
      toast.error("Could not load this image for cropping. Please re-upload it using Add Image.");
    } finally {
      setFetchingCropImageId(null);
    }
  };

  const handleConfirmCroppedUpload = async (fileToUpload: File) => {
    const replaceMeta = replacingImageMeta;
    setPendingCropFile(null);
    setReplacingImageMeta(null);
    try {
      const compressedFile = await compressImageFile(fileToUpload);
      // Upload cropped replacement FIRST so the old image is never lost if upload fails
      await uploadImage.mutateAsync({
        productId,
        file: compressedFile,
        isPrimary: replaceMeta ? replaceMeta.isPrimary : (product?.images?.length || 0) === 0,
      });
      if (replaceMeta) {
        try {
          await deleteImage.mutateAsync({ productId, imageId: replaceMeta.id });
        } catch {
          // Non-fatal: new image is already uploaded
        }
        toast.success("Product image cropped & updated!");
      } else {
        toast.success("Product image uploaded.");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to upload image.");
    }
  };

  const handleDeleteImage = async (imageId: number) => {
    const ok = await confirmAction({
      title: "Delete Image",
      message: "Delete this product image?",
      confirmText: "Delete",
      destructive: true,
    });
    if (ok) {
      try {
        await deleteImage.mutateAsync({ productId, imageId });
        toast.success("Product image deleted.");
      } catch (err: any) {
        toast.error("Failed to delete image.");
      }
    }
  };

  const handleSetPrimaryImage = async (imageId: number) => {
    setImageActionId(imageId);
    try {
      await adminClient.put(`/products/${productId}/images/${imageId}/primary`);
      await queryClient.invalidateQueries({ queryKey: ["products", productId] });
      toast.success("Primary cover image updated.");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to set primary image.");
    } finally {
      setImageActionId(null);
    }
  };

  const handleMoveImage = async (index: number, direction: -1 | 1) => {
    if (!product?.images) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= product.images.length) return;
    const reordered = [...product.images];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setImageActionId(moved.id);
    try {
      await adminClient.put(`/products/${productId}/images/reorder`, {
        image_ids: reordered.map((img) => img.id),
      });
      await queryClient.invalidateQueries({ queryKey: ["products", productId] });
      toast.success("Image order saved.");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to reorder images.");
    } finally {
      setImageActionId(null);
    }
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
            image_url: (colorVal && colorImageMap[colorVal]) ? colorImageMap[colorVal] : "",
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
    return "Failed to update product. Please check your inputs and try again.";
  };

  // --- Form Submission ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let effectiveBasePrice = Number(form.base_price) || 0;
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
          : "Selling price is required."
      );
    }

    setError(null);
    const payload: any = {
      name: form.name,
      product_type: productType,
      category_id: form.category_id || null,
      brand: form.brand || null,
      sku_prefix: form.sku_prefix || null,
      base_price: effectiveBasePrice,
      discount_price: form.discount_price ? Number(form.discount_price) : null,
      cost_price: form.cost_price ? Number(form.cost_price) : null,
      status: form.status,
      is_pos_active: form.is_pos_active,
      is_ecom_active: form.is_ecom_active,
      description: form.description || null,
      size_guide: form.size_guide || null,
      meta_title: form.meta_title || null,
      meta_description: form.meta_description || null,
      variants: productType === "simple"
        ? [
            {
              id: variants[0]?.id,
              sku: form.sku_prefix ? `${form.sku_prefix}-MAIN` : (variants[0]?.sku || ""),
              barcode: (form.barcode && typeof form.barcode === "string" && form.barcode.trim() !== "") ? form.barcode.trim() : null,
              price: effectiveBasePrice,
              discount_price: form.discount_price ? Number(form.discount_price) : null,
              cost_price: form.cost_price ? Number(form.cost_price) : null,
              stock: form.initial_stock !== undefined ? Number(form.initial_stock) : 0,
              is_active: true,
            },
          ]
        : variants.map((v) => {
            const customHex = v.color ? colorHexMap[v.color] : undefined;
            const mergedAttrs = v.attributes && typeof v.attributes === "object" ? { ...v.attributes } : {};
            if (customHex) {
              mergedAttrs._color_hex = customHex;
            }
            return {
              ...v,
              attributes: Object.keys(mergedAttrs).length > 0 ? mergedAttrs : null,
              barcode: (v.barcode && typeof v.barcode === "string" && v.barcode.trim() !== "") ? v.barcode.trim() : null,
              price: (!v.price || Number(v.price) <= 0) ? effectiveBasePrice : Number(v.price),
              discount_price: (v.discount_price && Number(v.discount_price) > 0) ? Number(v.discount_price) : (Number(form.discount_price) || null),
              cost_price: (!v.cost_price || Number(v.cost_price) <= 0) ? (Number(form.cost_price) || null) : Number(v.cost_price),
              image_url:
                v.image_url && String(v.image_url).trim() !== ""
                  ? v.image_url
                  : v.color && Object.prototype.hasOwnProperty.call(colorImageMap, v.color)
                  ? (colorImageMap[v.color] || null)
                  : null,
            };
          }),
    };

    try {
      await updateProduct.mutateAsync({ id: productId, payload });
      toast.success("Product updated successfully!");
    } catch (err: any) {
      setError(formatApiErrorMessage(err));
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-muted-foreground">Product not found.</p>
        <button
          onClick={() => router.push("/adminportal/superadmin/products")}
          className="px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold"
        >
          Back to Products
        </button>
      </div>
    );
  }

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
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Edit Product</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Updating {product.name} (ID: #{product.id})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/adminportal/superadmin/products")}
            className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-bold text-foreground transition-all"
          >
            Back
          </button>
          <button
            type="submit"
            form="edit-product-form"
            disabled={updateProduct.isPending}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-extrabold transition-all flex items-center gap-2 shadow-lg shadow-cyan-600/20 disabled:opacity-50"
          >
            {updateProduct.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Changes
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm font-medium whitespace-pre-line font-mono">
          {error}
        </div>
      )}

      <form id="edit-product-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* STEP 1: Product Classification */}
          <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] p-5 rounded-2xl space-y-4">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <Box className="h-4 w-4 text-cyan-400" /> 1. Product Type
            </h2>
            <div className="grid grid-cols-2 gap-3">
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
                  <p className="text-[11px] text-muted-foreground mt-0.5">Single item without variant choices.</p>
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
                  <p className="text-[11px] text-muted-foreground mt-0.5">Multi-size & color variant matrix.</p>
                </div>
              </button>
            </div>
          </div>

          {/* STEP 2: General Information */}
          <div className="admin-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">2. General Information</h2>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Product Title *</label>
              <input
                type="text"
                value={form.name || ""}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Description</label>
              <textarea
                rows={4}
                value={form.description || ""}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* STEP 3: 1:1 Square Gallery Studio */}
          <div className="admin-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-cyan-400" /> 3. Product Images
                </h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">Crop, zoom, or upload 1:1 square catalog photos.</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowMobilePreview((v) => !v)}
                  className="lg:hidden px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {showMobilePreview ? "Hide Preview" : "Live Preview"}
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadImage.isPending}
                  className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  {uploadImage.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
                  Add Image
                </button>
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </div>

            {/* Mobile inline Live Preview when toggled */}
            {showMobilePreview && (
              <div className="lg:hidden pt-1">
                {(() => {
                  const catMatch = categories?.find((c: any) => Number(c.id) === Number(form.category_id));
                  const firstVar = variants.find((v) => v.is_active !== false) || variants[0];
                  const pBase = productType === "variant" && Number(firstVar?.price) > 0 ? Number(firstVar.price) : Number(form.base_price) || 0;
                  const pDisc = productType === "variant" && Number(firstVar?.discount_price) > 0 ? Number(firstVar.discount_price) : Number(form.discount_price) || 0;
                  const pColors = Array.from(new Set(variants.map((v) => v.color).filter(Boolean))) as string[];
                  const primaryImgObj = product?.images?.find((im) => im.is_primary) || product?.images?.[0];
                  return (
                    <LiveProductCardPreview
                      name={form.name || product?.name || ""}
                      categoryName={catMatch?.name || product?.category?.name}
                      imageUrl={primaryImgObj ? getImageUrl(primaryImgObj.url) : null}
                      basePrice={pBase}
                      discountPrice={pDisc}
                      colors={pColors}
                      colorHexMap={colorHexMap}
                    />
                  );
                })()}
              </div>
            )}

            {product.images && product.images.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                {product.images.map((img, idx) => (
                  <div key={img.id} className="group flex flex-col rounded-xl overflow-hidden border border-white/[0.1] bg-[#F7F6F2]">
                    <div className="relative aspect-square w-full overflow-hidden">
                      <img src={getImageUrl(img.url)} alt="Product Image" className="w-full h-full object-contain p-1.5" />
                      {img.is_primary && (
                        <span className="absolute top-1.5 left-1.5 bg-cyan-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow">
                          Cover
                        </span>
                      )}
                    </div>
                    {/* Always-visible compact action bar (works cleanly on both mobile & desktop) */}
                    <div className="flex items-center justify-center gap-1 p-1.5 bg-slate-950/90 border-t border-white/10">
                      <button
                        type="button"
                        disabled={imageActionId !== null || fetchingCropImageId !== null}
                        onClick={() => handleEditExistingImage(img)}
                        title="Crop / Zoom Image"
                        className="p-1.5 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white transition-colors disabled:opacity-50"
                      >
                        {fetchingCropImageId === img.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Crop className="h-3 w-3" />
                        )}
                      </button>
                      {!img.is_primary && (
                        <button
                          type="button"
                          disabled={imageActionId !== null}
                          onClick={() => handleSetPrimaryImage(img.id)}
                          title="Set as Primary Cover"
                          className="p-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors disabled:opacity-50"
                        >
                          <Star className="h-3 w-3 fill-current" />
                        </button>
                      )}
                      {idx > 0 && (
                        <button
                          type="button"
                          disabled={imageActionId !== null}
                          onClick={() => handleMoveImage(idx, -1)}
                          title="Move Left"
                          className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-white border border-white/10 transition-colors disabled:opacity-50"
                        >
                          <ArrowLeft className="h-3 w-3" />
                        </button>
                      )}
                      {idx < (product.images?.length || 0) - 1 && (
                        <button
                          type="button"
                          disabled={imageActionId !== null}
                          onClick={() => handleMoveImage(idx, 1)}
                          title="Move Right"
                          className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-white border border-white/10 transition-colors disabled:opacity-50"
                        >
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={imageActionId !== null}
                        onClick={() => handleDeleteImage(img.id)}
                        title="Delete Image"
                        className="p-1.5 rounded-md bg-rose-600 hover:bg-rose-500 text-white transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 border-2 border-dashed border-white/[0.1] rounded-xl text-muted-foreground text-xs">
                No images uploaded yet. Click "Add Image" above.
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
                  Manage per-variant barcodes, prices, stock, and color photo associations.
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
                          <span key={val} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold">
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
                            <button type="button" onClick={() => removeOptionValue(optIdx, val)} className="hover:text-rose-400 transition-colors">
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
                        <button type="button" onClick={() => addOptionValue(optIdx)} className="p-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors">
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
                        const selectedUrl = colorImageMap[colorName] || "";
                        const selectedIdx = selectedUrl
                          ? (product.images || []).findIndex((im) => im.url === selectedUrl)
                          : -1;
                        const previewRaw = selectedUrl || product.images?.[0]?.url || "";
                        return (
                          <div key={colorName} className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2.5">
                            <div className="flex items-center gap-2.5">
                              {previewRaw ? (
                                <img
                                  src={getImageUrl(previewRaw)}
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
                                  {selectedIdx >= 0 ? `Assigned: Photo #${selectedIdx + 1}` : selectedUrl ? "Custom Assigned" : "Using Main Cover"}
                                </span>
                              </div>
                            </div>

                            {product.images && product.images.length > 0 ? (
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setColorImageMap((prev) => ({ ...prev, [colorName]: "" }))
                                  }
                                  className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                                    !selectedUrl
                                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                                      : "border-white/15 bg-black/40 text-muted-foreground hover:text-white"
                                  }`}
                                >
                                  Cover
                                </button>
                                {product.images.map((img, i) => {
                                  const isPicked = selectedUrl === img.url;
                                  return (
                                    <button
                                      key={img.id}
                                      type="button"
                                      onClick={() =>
                                        setColorImageMap((prev) => ({ ...prev, [colorName]: img.url }))
                                      }
                                      title={`Assign Photo #${i + 1} to ${colorName}`}
                                      className={`relative h-10 w-10 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                                        isPicked
                                          ? "border-cyan-400 ring-2 ring-cyan-400/40 scale-105"
                                          : "border-white/15 opacity-70 hover:opacity-100"
                                      }`}
                                    >
                                      <img src={getImageUrl(img.url)} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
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

              {/* Matrix Table & 1-Click Bulk Toolbar */}
              {variants.length > 0 && (
                <div className="space-y-3">
                  {/* ⚡ 1-Click Variant Bulk Automation Bar */}
                  <div className="admin-callout flex flex-wrap items-center justify-between gap-3 shadow-md">
                    <div className="flex items-center gap-2 text-cyan-300 font-extrabold text-xs">
                      <span>⚡ 1-Click Bulk Actions:</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {/* Bulk Price & Cost */}
                      <div className="flex items-center gap-1.5">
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
                        <th className="p-3">SKU</th>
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
                          <td className="p-3 font-bold text-foreground">
                            {v.attributes && Object.keys(v.attributes).some((k) => !k.startsWith("_")) ? (
                              <div className="flex flex-wrap gap-1">
                                {Object.entries(v.attributes)
                                  .filter(([k]) => !k.startsWith("_"))
                                  .map(([k, val]) => (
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

                          <td className="p-3">
                            <select
                              value={v.image_url || ""}
                              onChange={(e) => updateVariantRow(idx, "image_url", e.target.value)}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2 py-1 text-[11px] text-foreground outline-none focus:border-cyan-500 max-w-[100px]"
                            >
                              <option value="">Auto</option>
                              {(product.images || []).map((im, iIdx) => (
                                <option key={im.id} value={im.url}>
                                  Photo #{iIdx + 1}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td className="p-3">
                            <input
                              type="text"
                              value={v.sku || ""}
                              onChange={(e) => updateVariantRow(idx, "sku", e.target.value)}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs text-foreground font-mono w-28"
                            />
                          </td>

                          <td className="p-3">
                            <input
                              type="text"
                              value={v.barcode || ""}
                              onChange={(e) => updateVariantRow(idx, "barcode", e.target.value)}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs text-foreground font-mono w-28"
                            />
                          </td>

                          <td className="p-3">
                            <input
                              type="number"
                              placeholder={form.base_price ? String(form.base_price) : "0"}
                              value={v.price || ""}
                              onChange={(e) => updateVariantRow(idx, "price", parseFloat(e.target.value) || 0)}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs text-emerald-400 font-bold w-20"
                            />
                          </td>

                          <td className="p-3">
                            <input
                              type="number"
                              placeholder={form.discount_price ? String(form.discount_price) : "Optional"}
                              value={v.discount_price || ""}
                              onChange={(e) => updateVariantRow(idx, "discount_price", e.target.value ? parseFloat(e.target.value) : "")}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs text-amber-400 font-bold w-20"
                            />
                          </td>

                          <td className="p-3">
                            <input
                              type="number"
                              placeholder={form.cost_price ? String(form.cost_price) : "0"}
                              value={v.cost_price || ""}
                              onChange={(e) => updateVariantRow(idx, "cost_price", parseFloat(e.target.value) || 0)}
                              className="bg-black/50 border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs text-muted-foreground w-20"
                            />
                          </td>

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
            const firstVar = variants.find((v) => v.is_active !== false) || variants[0];
            const previewBase =
              productType === "variant" && Number(firstVar?.price) > 0
                ? Number(firstVar.price)
                : Number(form.base_price) || 0;
            const previewDiscount =
              productType === "variant" && Number(firstVar?.discount_price) > 0
                ? Number(firstVar.discount_price)
                : Number(form.discount_price) || 0;
            const previewModels = Array.from(
              new Set(variants.map((v) => v.size).filter(Boolean))
            ) as string[];
            const previewColors = Array.from(
              new Set(variants.map((v) => v.color).filter(Boolean))
            ) as string[];
            const primaryImgObj = product?.images?.find((im) => im.is_primary) || product?.images?.[0];
            const secondaryImgObj = product?.images?.find((im) => im.id !== primaryImgObj?.id);
            const previewColorImgs: Record<string, string> = {};
            Object.entries(colorImageMap).forEach(([colorName, rawUrl]) => {
              if (rawUrl) previewColorImgs[colorName] = getImageUrl(rawUrl);
            });

            return (
              <LiveProductCardPreview
                name={form.name || product?.name || ""}
                categoryName={catMatch?.name || product?.category?.name}
                imageUrl={primaryImgObj ? getImageUrl(primaryImgObj.url) : null}
                secondaryImageUrl={secondaryImgObj ? getImageUrl(secondaryImgObj.url) : null}
                basePrice={previewBase}
                discountPrice={previewDiscount}
                models={previewModels}
                colors={previewColors}
                colorImageUrls={previewColorImgs}
                colorHexMap={colorHexMap}
              />
            );
          })()}

          {/* Base Pricing & Inventory (Simple Product Mode vs Variable Summary) */}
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
                  value={form.base_price || ""}
                  onChange={(e) => setForm({ ...form, base_price: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-emerald-400 font-bold focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Discount Price (BDT)</label>
                <input
                  type="number"
                  value={form.discount_price || ""}
                  onChange={(e) => setForm({ ...form, discount_price: e.target.value ? parseFloat(e.target.value) : "" })}
                  className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Cost Price (BDT)</label>
                <input
                  type="number"
                  value={form.cost_price || ""}
                  onChange={(e) => setForm({ ...form, cost_price: e.target.value ? parseFloat(e.target.value) : "" })}
                  className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-muted-foreground focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="pt-3 border-t border-white/[0.08] space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-amber-400 mb-1">Stock Quantity</label>
                  <input
                    type="number"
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
                    value={form.barcode || ""}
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

          {/* Organization */}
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
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Brand</label>
              <input
                type="text"
                value={form.brand || ""}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">SKU Prefix</label>
              <input
                type="text"
                value={form.sku_prefix || ""}
                onChange={(e) => setForm({ ...form, sku_prefix: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-foreground font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* STEP 5: Product Description & Compatibility Specs (Bangla Supported) */}
          <div className="admin-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <Tag className="h-4 w-4 text-emerald-400" /> Description &amp; Compatibility Specs (Bangla Supported)
            </h2>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Full Product Description (বাংলা / English)</label>
              <textarea
                rows={5}
                placeholder="বাংলায় বা ইংরেজিতে পণ্যের বিস্তারিত বিবরণ লিখুন..."
                value={form.description || ""}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl p-3 text-sm text-foreground focus:outline-none focus:border-cyan-500 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Device Compatibility &amp; Key Specifications (কম্প্যাটিবিলিটি ও ফিচার)</label>
              <textarea
                rows={4}
                placeholder="যেমন: Compatible with iPhone 16 Pro Max · MagSafe Supported · Raised Camera Lip · Anti-Yellow TPU..."
                value={form.size_guide || ""}
                onChange={(e) => setForm({ ...form, size_guide: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl p-3 text-sm text-foreground focus:outline-none focus:border-cyan-500 font-sans"
              />
            </div>
          </div>

          {/* STEP 6: Search Engine Optimization (SEO Metadata) */}
          <div className="admin-card p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <Tag className="h-4 w-4 text-purple-400" /> Search Engine Optimization (SEO Metadata)
            </h2>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Meta Title (SEO শিরোনাম)</label>
              <input
                type="text"
                placeholder="Google সার্চ রেজাল্টে দেখানোর জন্য কাস্টম শিরোনাম..."
                value={form.meta_title || ""}
                onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-cyan-500 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Meta Description (SEO বিবরণ)</label>
              <textarea
                rows={3}
                placeholder="Google সার্চের নিচে ছোট সংক্ষেপ বা বিবরণ..."
                value={form.meta_description || ""}
                onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-xl p-3 text-sm text-foreground focus:outline-none focus:border-cyan-500 font-sans"
              />
            </div>
          </div>
        </div>

        {/* Sticky Mobile Bottom Save Bar (so admins never scroll 3000px back up to save) */}
        <div className="md:hidden fixed bottom-[calc(3.5rem+env(safe-area-inset-bottom))] inset-x-0 z-30 bg-card/95 backdrop-blur-xl border-t border-border px-3 py-2.5 shadow-[0_-4px_18px_rgba(0,0,0,0.12)]">
          <button
            type="submit"
            disabled={updateProduct.isPending}
            className="w-full h-11 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer"
          >
            {updateProduct.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {updateProduct.isPending ? "Saving Changes..." : "Save Product Changes"}
          </button>
        </div>

      </form>

      <ProductImageCropperModal
        file={pendingCropFile}
        title={replacingImageMeta ? "Crop & Zoom Existing Image (1:1)" : "Crop & Resize New Image (1:1)"}
        previewName={form.name || product?.name || "Product Title"}
        previewPrice={formatCurrency(Number(form.discount_price) > 0 ? Number(form.discount_price) : Number(form.base_price) || 0)}
        onCancel={() => {
          setPendingCropFile(null);
          setReplacingImageMeta(null);
        }}
        onApply={handleConfirmCroppedUpload}
        onUseOriginal={replacingImageMeta ? undefined : handleConfirmCroppedUpload}
      />
    </div>
  );
}
