import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { getApiBaseUrl } from "./api/baseUrl";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "BDT"): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateStr));
}

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

/**
 * Check if the current user has a specific permission.
 * Used for client-side UI gating only — backend enforces the real check.
 */
export function hasPermission(
  userPermissions: string[],
  permission: string,
  isSuperAdmin = false
): boolean {
  if (isSuperAdmin) return true;
  return userPermissions.includes(permission);
}

export function getImageUrl(input?: any): string {
  if (!input) return "";

  let raw = "";
  if (typeof input === "string") {
    raw = input.trim();
  } else if (typeof input === "object") {
    raw = (input.resolved_url || input.url || input.path || input.src || "").trim();
  }

  if (!raw) return "";

  // Strip legacy localhost / 127.0.0.1 origins from DB records
  raw = raw.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?/, "");

  // If already absolute HTTP URL for external domains (e.g. Unsplash, CDN):
  if (raw.startsWith("http://") || raw.startsWith("https://")) {
    return raw;
  }

  // Strip redundant storage prefixes
  let cleanPath = raw;
  if (cleanPath.startsWith("/storage/")) {
    cleanPath = cleanPath.slice("/storage/".length);
  } else if (cleanPath.startsWith("storage/")) {
    cleanPath = cleanPath.slice("storage/".length);
  } else {
    cleanPath = cleanPath.replace(/^\//, "");
  }

  // Resolve against dynamic backend API storage base URL
  const apiBase = getApiBaseUrl().replace(/\/api(\/v\d+)?\/?$/, "");
  return `${apiBase}/storage/${cleanPath}`;
}

// Graceful, ultra-clean luxury Phone Case vector SVG fallback (Zero broken icons)
export const PLACEHOLDER_PRODUCT_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="100%" height="100%">
  <defs>
    <linearGradient id="casebg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#18181b"/>
      <stop offset="50%" stop-color="#09090b"/>
      <stop offset="100%" stop-color="#000000"/>
    </linearGradient>
    <linearGradient id="goldgrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
  </defs>
  <rect width="400" height="500" fill="#0c0a09"/>
  <circle cx="200" cy="220" r="140" fill="#1c1917" opacity="0.8"/>
  <!-- Phone Case Silhouette -->
  <g transform="translate(110, 60)">
    <rect x="0" y="0" width="180" height="320" rx="36" fill="url(#casebg)" stroke="#27272a" stroke-width="4"/>
    <!-- Camera Island -->
    <rect x="18" y="20" width="60" height="65" rx="16" fill="#18181b" stroke="#3f3f46" stroke-width="2"/>
    <circle cx="36" cy="38" r="10" fill="#09090b" stroke="#52525b" stroke-width="2"/>
    <circle cx="36" cy="67" r="10" fill="#09090b" stroke="#52525b" stroke-width="2"/>
    <circle cx="60" cy="52" r="7" fill="#09090b" stroke="#52525b" stroke-width="2"/>
    <circle cx="62" cy="33" r="3" fill="#fbbf24"/>
    <!-- MagSafe Ring -->
    <circle cx="90" cy="180" r="42" fill="none" stroke="#3f3f46" stroke-width="3" stroke-dasharray="4 2"/>
    <rect x="87" y="226" width="6" height="18" rx="3" fill="#3f3f46"/>
  </g>
  <!-- Luxury Monogram Pill -->
  <rect x="70" y="420" width="260" height="34" rx="17" fill="#1c1917" stroke="#3f3f46" stroke-width="1"/>
  <text x="200" y="442" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="900" fill="#fbbf24" text-anchor="middle" letter-spacing="2">STYLISH CASE</text>
  <text x="200" y="475" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#a1a1aa" text-anchor="middle">Premium Mobile Accessories</text>
</svg>`
  );

export const PLACEHOLDER_PANJABI_SVG = PLACEHOLDER_PRODUCT_SVG;

export function formatApiErrorMessage(err: any): string {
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
  return "An unexpected error occurred.";
}

/**
 * Automatically compresses high-resolution camera images using HTML5 Canvas
 * to prevent server upload limit errors while retaining ultra-sharp visual quality.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1800,
  quality = 0.88
): Promise<File> {
  if (!file || !file.type.startsWith("image/") || file.size <= 600 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      let width = img.width;
      let height = img.height;

      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        return resolve(file);
      }

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      const outputMime = canvas.toDataURL("image/webp").startsWith("data:image/webp")
        ? "image/webp"
        : "image/jpeg";

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            return resolve(file);
          }
          const extension = outputMime === "image/webp" ? ".webp" : ".jpg";
          const newFileName = file.name.replace(/\.[^/.]+$/, "") + extension;
          const compressedFile = new File([blob], newFileName, {
            type: outputMime,
            lastModified: Date.now(),
          });
          resolve(compressedFile);
        },
        outputMime,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };

    img.src = url;
  });
}

