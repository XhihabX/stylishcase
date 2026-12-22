"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "@/lib/api/products";
import type { Product, ProductCategory, ProductVariant } from "@/lib/api/products";

const CATEGORIES_KEY = "product-categories";
const PRODUCTS_KEY = "products";
const STOCK_KEY = "product-stock";
const MOVEMENTS_KEY = "product-movements";

// ── Categories ───────────────────────────────────────────────────────────────

export function useProductCategories() {
  return useQuery({
    queryKey: [CATEGORIES_KEY],
    queryFn: () => productsApi.getCategories(),
  });
}

export function useCreateProductCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; parent_id?: number | null } | FormData) => productsApi.createCategory(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [CATEGORIES_KEY] }),
  });
}

export function useUpdateProductCategory(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; parent_id?: number | null } | FormData) => productsApi.updateCategory(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [CATEGORIES_KEY] }),
  });
}

export function useDeleteProductCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productsApi.deleteCategory(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [CATEGORIES_KEY] }),
  });
}

// ── Products ──────────────────────────────────────────────────────────────────

export function useProducts(params?: { search?: string; category_id?: number; status?: string; page?: number; per_page?: number }) {
  return useQuery({
    queryKey: [PRODUCTS_KEY, params],
    queryFn: () => productsApi.listProducts(params),
  });
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: [PRODUCTS_KEY, id],
    queryFn: () => productsApi.getProduct(id),
    enabled: !!id,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Product> | FormData) => productsApi.createProduct(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] }),
  });
}

export function useUpdateProduct(id?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: number, payload: Partial<Product> }) => productsApi.updateProduct(args.id, args.payload),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] });
      qc.invalidateQueries({ queryKey: [PRODUCTS_KEY, variables.id] });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productsApi.deleteProduct(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] });
      qc.invalidateQueries({ queryKey: ["recycle-bin"] });
    },
  });
}

export function useDuplicateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productsApi.duplicateProduct(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] }),
  });
}

export function useToggleProductStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productsApi.toggleStatus(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] }),
  });
}

export function useBulkUpdateProductStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { product_ids: number[]; status: string }) => productsApi.bulkUpdateStatus(args.product_ids, args.status),
    onSuccess: () => qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] }),
  });
}

export function useImportProducts() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => productsApi.importProducts(file),
    onSuccess: () => qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] }),
  });
}

// ── Images ──────────────────────────────────────────────────────────────────

export function useUploadProductImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { productId: number, file: File, isPrimary?: boolean }) => productsApi.uploadImage(args.productId, args.file, args.isPrimary),
    onSuccess: (_, variables) => qc.invalidateQueries({ queryKey: [PRODUCTS_KEY, variables.productId] }),
  });
}

export function useDeleteProductImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { productId: number, imageId: number }) => productsApi.deleteImage(args.productId, args.imageId),
    onSuccess: (_, variables) => qc.invalidateQueries({ queryKey: [PRODUCTS_KEY, variables.productId] }),
  });
}

// ── Variants ──────────────────────────────────────────────────────────────────

export function useCreateProductVariant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<ProductVariant>) => productsApi.createVariant(payload),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: [PRODUCTS_KEY, variables.product_id] });
    },
  });
}

export function useUpdateProductVariant(id: number, productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<ProductVariant>) => productsApi.updateVariant(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [PRODUCTS_KEY, productId] });
    },
  });
}

// ── Stock ─────────────────────────────────────────────────────────────────────

export function useProductStock(params?: { search?: string; location_id?: number; product_variant_id?: number; page?: number }) {
  return useQuery({
    queryKey: [STOCK_KEY, params],
    queryFn: () => productsApi.listStock(params),
  });
}

export function useProductMovements(params?: { search?: string; location_id?: number; product_variant_id?: number; page?: number }) {
  return useQuery({
    queryKey: [MOVEMENTS_KEY, params],
    queryFn: () => productsApi.listMovements(params),
  });
}

export function useAdjustProductStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof productsApi.adjustStock>[0]) => productsApi.adjustStock(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [STOCK_KEY] });
      qc.invalidateQueries({ queryKey: [MOVEMENTS_KEY] });
    },
  });
}

export function useBulkAdjustProductStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof productsApi.bulkAdjustStock>[0]) => productsApi.bulkAdjustStock(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [STOCK_KEY] });
      qc.invalidateQueries({ queryKey: [MOVEMENTS_KEY] });
    },
  });
}

export function useTransferProductStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof productsApi.transferStock>[0]) => productsApi.transferStock(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [STOCK_KEY] });
      qc.invalidateQueries({ queryKey: [MOVEMENTS_KEY] });
    },
  });
}
