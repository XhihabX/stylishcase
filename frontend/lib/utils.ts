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

// Graceful, ultra-clean luxury Panjabi silhouette SVG fallback (Zero broken icons)
export const PLACEHOLDER_PANJABI_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F8F7FF"/>
      <stop offset="50%" stop-color="#F1EFFE"/>
      <stop offset="100%" stop-color="#E5E1FD"/>
    </linearGradient>
    <linearGradient id="fabric" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#F8F7FD"/>
    </linearGradient>
  </defs>
  <rect width="400" height="500" fill="url(#bg)"/>
  <circle cx="200" cy="180" r="130" fill="#E8E4FD" opacity="0.6"/>
  <!-- Panjabi Silhouette -->
  <g transform="translate(100, 60)">
    <path d="M 40 55 L 100 25 L 160 55 L 175 145 L 155 330 L 45 330 L 25 145 Z" fill="url(#fabric)" stroke="#C7C2F5" stroke-width="2"/>
    <path d="M 40 55 L 8 150 L 36 160 L 55 95 Z" fill="url(#fabric)" stroke="#C7C2F5" stroke-width="2"/>
    <path d="M 160 55 L 192 150 L 164 160 L 145 95 Z" fill="url(#fabric)" stroke="#C7C2F5" stroke-width="2"/>
    <!-- Bandhgala Collar -->
    <path d="M 80 25 C 80 15, 120 15, 120 25 L 122 42 C 122 48, 78 48, 78 42 Z" fill="#FFFFFF" stroke="#050315" stroke-width="2"/>
    <!-- Buttons -->
    <rect x="96" y="42" width="8" height="110" fill="#FFFFFF" stroke="#C7C2F5" stroke-width="1.5"/>
    <circle cx="100" cy="56" r="2.5" fill="#050315"/>
    <circle cx="100" cy="78" r="2.5" fill="#050315"/>
    <circle cx="100" cy="100" r="2.5" fill="#050315"/>
    <circle cx="100" cy="122" r="2.5" fill="#050315"/>
    <circle cx="100" cy="144" r="2.5" fill="#050315"/>
  </g>
  <!-- Luxury Monogram Pill -->
  <rect x="70" y="420" width="260" height="34" rx="17" fill="#050315"/>
  <text x="200" y="442" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="900" fill="#DEDCFF" text-anchor="middle" letter-spacing="2">MIRFASHION EXCLUSIVE</text>
  <text x="200" y="475" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#57547A" text-anchor="middle">Handcrafted Luxury Panjabi</text>
</svg>`
  );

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

